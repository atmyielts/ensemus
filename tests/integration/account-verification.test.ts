// Who may trust an email address, against the real auth role and Better Auth (RC2 security review, 1 and
// 2). FLAGGED FOR HUMAN SECURITY REVIEW, with 0840. Every address and password is a generated test value.
import { randomUUID } from 'node:crypto';
import { parseSetCookieHeader } from 'better-auth/cookies';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { acceptInvitation, createInvitation } from '@ensemus/application';
import { createAuth } from '@ensemus/auth';
import {
  createOrganization,
  openAppDatabase,
  resolveTenantContext,
  type TenantContext,
} from '@ensemus/database';
import { urls } from '../helpers/stack';

const baseURL = 'http://127.0.0.1:3996';
const STRANGER = 'the stranger chose this password';
const OWNER = 'the mailbox owner chose this one';
const NEXT = 'a third generated long password';
const address = (label: string) => `${label}-${randomUUID()}@example.invalid`;

describe('who an email address is trusted for', () => {
  const mailed: { link: string; account?: string; newAddress?: string }[] = [];
  const runtime = createAuth({
    databaseUrl: urls.auth(),
    secret: 'test-only-secret-'.padEnd(40, 'v'),
    baseURL,
    allowSignup: true,
    mail: {
      // Keeps what would be sealed, so the test can follow the link as the mailbox's holder would.
      seal: ({ plaintext }) => {
        mailed.push(JSON.parse(plaintext));
        const bytes = Buffer.from('generated');
        return { keyId: 'k', wrappedKey: bytes, iv: bytes, ciphertext: bytes, authTag: bytes };
      },
    },
  });
  const app = openAppDatabase(urls.app(), { max: 3 });
  const auth = new pg.Client({ connectionString: urls.auth() });
  const su = new pg.Client({ connectionString: urls.superuser() });
  let owner: TenantContext;

  beforeAll(async () => {
    await Promise.all([auth.connect(), su.connect()]);
    const id = randomUUID();
    await auth.query(
      'insert into identity.users (id, name, email, email_verified) values ($1,$2,$3,true)',
      [id, 'Verification owner', address('verification-owner')],
    );
    const { organizationId } = await createOrganization(app.db, {
      userId: id,
      name: 'Verification Test Ltd',
      commercialMode: 'byom',
    });
    owner = await resolveTenantContext(app.db, id, organizationId);
  });
  afterAll(async () => {
    await Promise.all([auth.end(), su.end(), app.close(), runtime.close()]);
  });

  /** Each browser has an address of its own, so one test's requests never use up another's limit. */
  const browser = (cookie = '') =>
    new Headers({
      ...(cookie ? { cookie } : {}),
      'x-forwarded-for': `198.51.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`,
    });
  const cookieOf = (setCookie: string | null) =>
    [...parseSetCookieHeader(setCookie ?? '')]
      .map(([name, value]) => `${name}=${value.value}`)
      .join('; ');
  const register = async (email: string, password: string) => {
    const answer = await runtime.submitCredentials(
      { path: '/sign-up/email', body: { name: 'Generated person', email, password } },
      browser(),
    );
    expect(answer.outcome).toBe('accepted');
    return cookieOf(answer.setCookie);
  };
  const signIn = async (email: string, password: string) => {
    const answer = await runtime.submitCredentials(
      { path: '/sign-in/email', body: { email, password } },
      browser(),
    );
    return { outcome: answer.outcome, cookie: cookieOf(answer.setCookie) };
  };
  const person = async (cookie: string) => {
    const session = await runtime.readInteractiveSession(browser(cookie));
    return session?.user ?? null;
  };
  /** The newest link to this path, for mail about this account. */
  const linkTo = async (path: string, account?: string) => {
    const find = () =>
      mailed.findLast(
        (mail) => mail.link.includes(path) && (!account || mail.account === account.toLowerCase()),
      );
    await expect.poll(find).toBeDefined();
    const mail = find()!;
    return decodeURIComponent(mail.link.split(`${path}/`)[1]!);
  };
  const noticesTo = async (email: string) =>
    (
      await su.query<{ kind: string }>(
        `select kind from platform.account_mail_outbox
          where recipient_sha256 = encode(sha256(convert_to(lower($1),'UTF8')),'hex')`,
        [email],
      )
    ).rows.map((row) => row.kind);
  const join = async (token: string, cookie: string) => {
    const user = (await person(cookie))!;
    return acceptInvitation(app.db, {
      token,
      userId: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
    });
  };

  it('never lets a forwarded invitation in when the invited person confirms the address', async () => {
    const invited = address('invited');
    const { token: invitation } = await createInvitation(app.db, owner, { email: invited });
    // Someone holding the forwarded link registers the invited address, and waits.
    const stranger = await register(invited, STRANGER);
    expect(await join(invitation, stranger)).toEqual({ status: 'awaiting_confirmation' });

    // The real person presses the button in their mail, signed in to nothing.
    const link = await linkTo('/verify-email', invited);
    expect(await runtime.account.describeVerification(link, browser())).toMatchObject({
      email: invited,
      needs: 'password',
    });
    expect(await runtime.account.verifyEmail(link, browser())).toEqual({
      outcome: 'password_needed',
    });
    expect((await person(stranger))?.emailVerified).toBe(false);
    expect(await join(invitation, stranger)).toEqual({ status: 'awaiting_confirmation' });

    // They choose a password instead. The stranger is out, with nothing left to come back with.
    expect(await runtime.account.claimMailbox(link, OWNER, browser())).toBe('done');
    expect(await person(stranger)).toBeNull();
    expect((await signIn(invited, STRANGER)).outcome).toBe('refused');
    const real = await signIn(invited, OWNER);
    expect(real.outcome).toBe('accepted');
    expect(await join(invitation, real.cookie)).toMatchObject({ status: 'joined' });
    // The link is spent, for either of them.
    expect(await runtime.account.claimMailbox(link, NEXT, browser())).toBe('invalid');
  });

  it('takes away a stranger’s second factor and company sign-in too, unless a company relies on them', async () => {
    const plant = async (userId: string) => {
      await auth.query(
        `insert into identity.accounts (user_id, account_id, provider_id) values ($1, $2, 'generated-sso')`,
        [userId, randomUUID()],
      );
      await auth.query(
        `insert into identity.two_factors (user_id, secret, backup_codes, verified)
         values ($1, 'generated', 'generated', true)`,
        [userId],
      );
      await auth.query('update identity.users set two_factor_enabled=true where id=$1', [userId]);
    };
    const left = async (userId: string) =>
      (
        await auth.query(
          `select email_verified, two_factor_enabled,
             (select count(*)::int from identity.accounts a where a.user_id=u.id) as methods,
             (select count(*)::int from identity.two_factors f where f.user_id=u.id) as factors
           from identity.users u where id=$1`,
          [userId],
        )
      ).rows[0];

    const email = address('planted');
    const id = (await person(await register(email, STRANGER)))!.id;
    await plant(id);
    const link = await linkTo('/verify-email', email);
    expect(await runtime.account.claimMailbox(link, OWNER, browser())).toBe('done');
    expect(await left(id)).toEqual({
      email_verified: true,
      two_factor_enabled: false,
      methods: 1,
      factors: 0,
    });

    const member = address('member');
    const { token } = await createInvitation(app.db, owner, { email: member });
    const cookie = await register(member, OWNER);
    const memberId = (await person(cookie))!.id;
    await auth.query('update identity.users set email_verified=true where id=$1', [memberId]);
    expect(await join(token, cookie)).toMatchObject({ status: 'joined' });
    await auth.query('update identity.users set email_verified=false where id=$1', [memberId]);
    await plant(memberId);
    const theirs = await linkTo('/verify-email', member);
    expect(await runtime.account.describeVerification(theirs, browser())).toMatchObject({
      needs: 'sign_in',
    });
    expect(await runtime.account.claimMailbox(theirs, NEXT, browser())).toBe('invalid');
    expect(await left(memberId)).toMatchObject({ methods: 2, factors: 1, email_verified: false });
  });

  it('confirms with one press for someone who signs up and follows the link where they are signed in', async () => {
    const email = address('ordinary');
    const cookie = await register(email, OWNER);
    const link = await linkTo('/verify-email', email);
    expect(await runtime.account.verifyEmail(link, browser(cookie))).toEqual({ outcome: 'done' });
    expect((await person(cookie))?.emailVerified).toBe(true);
    // Pressed twice, it says the same, and a mailbox that only has the old link gets nothing from it.
    expect(await runtime.account.verifyEmail(link, browser(cookie))).toEqual({ outcome: 'done' });
    expect(await runtime.account.claimMailbox(link, NEXT, browser())).toBe('invalid');
  });

  it('lets someone who forgot their password back in, and a reset clears out a stranger', async () => {
    const email = address('forgotten');
    const stranger = await register(email, STRANGER);
    expect(await runtime.account.requestPasswordReset(email, browser())).toBe('done');
    const reset = await linkTo('/reset-password');
    expect(await runtime.account.resetPassword(reset, OWNER, browser())).toBe('done');
    expect(await person(stranger)).toBeNull();
    const back = await signIn(email, OWNER);
    expect((await person(back.cookie))?.emailVerified).toBe(true);
    expect(await noticesTo(email)).toContain('password_changed');
  });

  it('changes an address: password first, both mailboxes, then everyone else is out and the old one is told', async () => {
    const from = address('moving-from');
    const to = address('moving-to');
    const cookie = await register(from, OWNER);
    const id = (await person(cookie))!.id;
    await runtime.account.verifyEmail(await linkTo('/verify-email', from), browser(cookie));
    const elsewhere = (await signIn(from, OWNER)).cookie;
    // A reset link that is already in the old mailbox.
    await runtime.account.requestPasswordReset(from, browser());
    const outstanding = await linkTo('/reset-password');

    const change = (password: string) =>
      runtime.account.changeEmail({ userId: id, newEmail: to, password }, browser(cookie));
    expect(await change('not the password at all')).toBe('invalid');
    expect(await change(OWNER)).toBe('done');
    await expect.poll(() => mailed.findLast((mail) => mail.newAddress === to)).toBeDefined();
    const approve = decodeURIComponent(
      mailed.findLast((mail) => mail.newAddress === to)!.link.split('/verify-email/')[1]!,
    );
    const before = mailed.length;
    expect(await runtime.account.verifyEmail(approve, browser())).toEqual({ outcome: 'done' });
    await expect.poll(() => mailed.length).toBeGreaterThan(before);
    const finish = decodeURIComponent(mailed.at(-1)!.link.split('/verify-email/')[1]!);

    // Without the account's own session, the new mailbox alone moves nothing.
    expect(await runtime.account.verifyEmail(finish, browser())).toEqual({
      outcome: 'sign_in_needed',
    });
    expect((await person(cookie))?.email).toBe(from);
    expect(await runtime.account.verifyEmail(finish, browser(cookie))).toEqual({ outcome: 'done' });
    expect(await person(cookie)).toMatchObject({ email: to, emailVerified: true });
    expect(await person(elsewhere)).toBeNull();
    expect(await runtime.account.resetPassword(outstanding, NEXT, browser())).toBe('invalid');
    expect(await noticesTo(from)).toContain('email_changed');
    expect((await signIn(to, OWNER)).outcome).toBe('accepted');
  });

  it('never puts your address on a stranger’s account when you press their link', async () => {
    const theirs = address('strange');
    const yours = address('yours');
    const cookie = await register(theirs, STRANGER);
    const id = (await person(cookie))!.id;
    // Their own address was never proven, so the link goes straight to yours.
    expect(
      await runtime.account.changeEmail(
        { userId: id, newEmail: yours, password: STRANGER },
        browser(cookie),
      ),
    ).toBe('done');
    const link = decodeURIComponent(mailed.at(-1)!.link.split('/verify-email/')[1]!);
    expect(await runtime.account.describeVerification(link, browser())).toMatchObject({
      email: theirs,
      newEmail: yours,
      needs: 'sign_in',
    });
    expect(await runtime.account.verifyEmail(link, browser())).toEqual({
      outcome: 'sign_in_needed',
    });
    expect((await person(cookie))?.email).toBe(theirs);
  });

  it('answers none of it on the public endpoints, with a real session', async () => {
    const email = address('stolen');
    const cookie = await register(email, OWNER);
    for (const [path, body] of [
      ['/change-email', { newEmail: address('taken') }],
      ['/verify-password', { password: OWNER }],
      ['/change-password', { currentPassword: OWNER, newPassword: NEXT }],
      ['/update-user', { name: 'Someone else' }],
      ['/revoke-sessions', {}],
      ['/request-password-reset', { email }],
    ] as const) {
      const response = await runtime.auth.handler(
        new Request(`${baseURL}/api/auth${path}`, {
          method: 'POST',
          headers: { cookie, origin: baseURL, 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
      expect(response.status, path).toBe(404);
    }
    expect((await signIn(email, OWNER)).outcome).toBe('accepted');
  });

  it('tells the auth role only whether someone is in a company, and no other role even that', async () => {
    await expect(auth.query('select id from org.memberships limit 1')).rejects.toThrow(
      /permission denied/,
    );
    const ask = (userId: string) =>
      auth.query('select identity.account_is_in_company($1) as joined', [userId]);
    expect((await ask(owner.userId)).rows).toEqual([{ joined: true }]);
    expect((await ask(randomUUID())).rows).toEqual([{ joined: false }]);
    const web = new pg.Client({ connectionString: urls.app() });
    await web.connect();
    try {
      await expect(
        web.query('select identity.account_is_in_company($1)', [owner.userId]),
      ).rejects.toThrow(/permission denied/);
    } finally {
      await web.end();
    }
  });
});
