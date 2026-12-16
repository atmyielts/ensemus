// Following a verification link proves the mailbox to whoever followed it, never to whoever registered
// (RC2 security review, 1 and 2). Better Auth and the database are doubles here; the real ones are in
// tests/integration/account-verification.test.ts.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { signJWT } from 'better-auth/crypto';

const calls: { name: string; input: Record<string, unknown> }[] = [];
let mailbox: { email: string; emailVerified: boolean; claimable: boolean } | null = null;
let claimed = true;
let changed: 'changed' | 'unavailable' = 'changed';
const admitted = {
  version: 1,
  phase: 'admitted',
  generation: 'g',
  cutoff: null as string | null,
  notBefore: null,
};
vi.mock('@ensemus/database/auth', () => ({
  queueAccountMail: async () => undefined,
  clearMailSuppression: async (_db: unknown, address: string) =>
    void calls.push({ name: 'clearMailSuppression', input: { address } }),
  reserveReauthentication: async () => true,
  revokeSessionAssurances: async () => undefined,
  readAuthRestoreAdmission: async () => admitted,
  isRestoreAdmissionDenied: () => false,
  readMailbox: async () => mailbox,
  claimMailbox: async (_db: unknown, input: Record<string, unknown>) => {
    calls.push({ name: 'claimMailbox', input });
    return claimed;
  },
  finishEmailChange: async (_db: unknown, input: Record<string, unknown>) => {
    calls.push({ name: 'finishEmailChange', input });
    return changed;
  },
}));

const { createAccountRecovery } = await import('./account-mail');

const SECRET = 'generated-recovery-test-key-never-a-real-credential';
const USER = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const NEXT = 'a generated long password';
const person = { id: USER, email: 'ada@example.invalid', name: 'Ada' };
const routed: { path: string; cookie: string | null }[] = [];
let session: { userId: string; sessionId: string } | null = null;
const notices: string[] = [];

const recovery = createAccountRecovery({
  db: {} as never,
  baseURL: 'https://ensemus.example.invalid',
  secret: SECRET,
  handler: async (request) => {
    routed.push({ path: new URL(request.url).pathname, cookie: request.headers.get('cookie') });
    return Response.json({ status: true });
  },
  currentSession: async () => session,
  verifyPassword: async () => true,
  hashPassword: async (password) => `hash-of:${password}`,
  mail: {
    passwordChanged: async (user) => void notices.push(`password:${user.email}`),
    emailChanged: async (user, from) => void notices.push(`email:${from}->${user.email}`),
  },
});
const token = (claims: Record<string, unknown>, seconds = 3600, secret = SECRET) =>
  signJWT(claims, secret, seconds);
const firstAddress = () => token({ email: person.email, userId: USER });
const moving = () =>
  token({
    email: person.email,
    updateTo: 'new@example.invalid',
    requestType: 'change-email-verification',
    userId: USER,
  });
const headers = new Headers({ cookie: 'generated=1' });

beforeEach(() => {
  calls.length = routed.length = notices.length = 0;
  mailbox = { email: person.email, emailVerified: false, claimable: true };
  session = null;
  claimed = true;
  changed = 'changed';
  admitted.cutoff = null;
});

describe('confirming a first address', () => {
  it('works with one click for the person signed in to that same account', async () => {
    session = { userId: USER, sessionId: 's1' };
    expect(await recovery.describeVerification(await firstAddress(), headers)).toEqual({
      state: 'ready',
      purpose: 'verify',
      email: person.email,
      newEmail: null,
      needs: 'confirm',
    });
    expect(await recovery.verifyEmail(await firstAddress(), headers)).toEqual({ outcome: 'done' });
    expect(routed.map((call) => call.path)).toEqual(['/api/auth/verify-email']);
    expect(calls).toEqual([]);
  });

  it.each([
    ['nobody is signed in', null],
    ['someone else is', { userId: OTHER, sessionId: 's2' }],
  ])('trusts nothing when %s, and asks for a password instead', async (_label, current) => {
    session = current;
    const link = await firstAddress();
    expect(await recovery.describeVerification(link, headers)).toMatchObject({
      state: 'ready',
      email: person.email,
      needs: 'password',
    });
    expect(await recovery.verifyEmail(link, headers)).toEqual({ outcome: 'password_needed' });
    expect(routed).toEqual([]);
    expect(calls).toEqual([]);
  });

  it('hands the account to whoever holds the mailbox, with their own password, and tells them', async () => {
    const link = await firstAddress();
    expect(await recovery.claimMailbox(link, NEXT, headers)).toBe('done');
    expect(calls).toEqual([
      {
        name: 'claimMailbox',
        input: { userId: USER, email: person.email, passwordHash: `hash-of:${NEXT}` },
      },
      { name: 'clearMailSuppression', input: { address: person.email } },
    ]);
    expect(notices).toEqual([`password:${person.email}`]);
  });

  it('asks someone to sign in when their company relies on more than a password', async () => {
    mailbox = { email: person.email, emailVerified: false, claimable: false };
    const link = await firstAddress();
    expect(await recovery.describeVerification(link, headers)).toMatchObject({ needs: 'sign_in' });
    expect(await recovery.verifyEmail(link, headers)).toEqual({ outcome: 'sign_in_needed' });
    expect(await recovery.claimMailbox(link, NEXT, headers)).toBe('invalid');
    expect(calls).toEqual([]);
  });

  it('refuses a short password, and a link already used, before anything changes', async () => {
    const link = await firstAddress();
    expect(await recovery.claimMailbox(link, 'too short', headers)).toBe('weak');
    expect(await recovery.claimMailbox(link, 'x'.repeat(129), headers)).toBe('weak');
    mailbox = { email: person.email, emailVerified: true, claimable: true };
    expect(await recovery.describeVerification(link, headers)).toEqual({ state: 'settled' });
    expect(await recovery.claimMailbox(link, NEXT, headers)).toBe('invalid');
    expect(calls).toEqual([]);
    mailbox = { email: person.email, emailVerified: false, claimable: true };
    claimed = false;
    expect(await recovery.claimMailbox(link, NEXT, headers)).toBe('invalid');
    expect(notices).toEqual([]);
  });

  it('refuses a forged, expired, stale or malformed link', async () => {
    const forged = await token({ email: person.email, userId: USER }, 3600, 'b'.repeat(40));
    const expired = await token({ email: person.email, userId: USER }, -60);
    const unbound = await token({ email: person.email });
    const unknownKind = await token({
      email: person.email,
      userId: USER,
      updateTo: 'new@example.invalid',
    });
    expect(await recovery.describeVerification(forged, headers)).toEqual({ state: 'invalid' });
    expect(await recovery.describeVerification(expired, headers)).toEqual({ state: 'expired' });
    expect(await recovery.describeVerification(unbound, headers)).toEqual({ state: 'invalid' });
    expect(await recovery.describeVerification(unknownKind, headers)).toEqual({ state: 'invalid' });
    expect(await recovery.describeVerification('nonsense', headers)).toEqual({ state: 'invalid' });
    for (const link of [forged, expired, unbound, unknownKind]) {
      expect(await recovery.claimMailbox(link, NEXT, headers)).not.toBe('done');
      expect(await recovery.verifyEmail(link, headers)).not.toEqual({ outcome: 'done' });
    }
    mailbox = { email: 'moved@example.invalid', emailVerified: false, claimable: true };
    expect(await recovery.describeVerification(await firstAddress(), headers)).toEqual({
      state: 'invalid',
    });
    expect(calls).toEqual([]);
    expect(routed).toEqual([]);
  });

  it('refuses a link from before a restore', async () => {
    admitted.cutoff = new Date(Date.now() + 60_000).toISOString();
    session = { userId: USER, sessionId: 's1' };
    expect(await recovery.verifyEmail(await firstAddress(), headers)).toEqual({
      outcome: 'invalid',
    });
    expect(routed).toEqual([]);
  });

  it('never takes a change of address for a first address', async () => {
    expect(await recovery.claimMailbox(await moving(), NEXT, headers)).toBe('invalid');
    expect(calls).toEqual([]);
  });
});

describe('finishing a change of address', () => {
  it('needs the account’s own session, so a stranger cannot put your address on theirs', async () => {
    for (const current of [null, { userId: OTHER, sessionId: 's2' }]) {
      session = current;
      expect(await recovery.describeVerification(await moving(), headers)).toEqual({
        state: 'ready',
        purpose: 'finish_change',
        email: person.email,
        newEmail: 'new@example.invalid',
        needs: 'sign_in',
      });
      expect(await recovery.verifyEmail(await moving(), headers)).toEqual({
        outcome: 'sign_in_needed',
      });
    }
    expect(calls).toEqual([]);
    expect(routed).toEqual([]);
  });

  it('keeps this session only, and tells the address being left', async () => {
    session = { userId: USER, sessionId: 's1' };
    expect(await recovery.verifyEmail(await moving(), headers)).toEqual({ outcome: 'done' });
    expect(calls[0]).toEqual({
      name: 'finishEmailChange',
      input: {
        userId: USER,
        sessionId: 's1',
        from: person.email,
        to: 'new@example.invalid',
      },
    });
    expect(notices).toEqual([`email:${person.email}->new@example.invalid`]);
  });

  it('says the link does not work when someone took the address meanwhile', async () => {
    session = { userId: USER, sessionId: 's1' };
    changed = 'unavailable';
    expect(await recovery.verifyEmail(await moving(), headers)).toEqual({ outcome: 'invalid' });
    expect(notices).toEqual([]);
  });
});

describe('approving a change from the address being left', () => {
  it('works from any browser, and never carries another account’s session', async () => {
    session = { userId: OTHER, sessionId: 's2' };
    const link = await token({
      email: person.email,
      updateTo: 'new@example.invalid',
      requestType: 'change-email-confirmation',
      userId: USER,
    });
    expect(await recovery.describeVerification(link, headers)).toMatchObject({
      purpose: 'approve_change',
      needs: 'confirm',
    });
    expect(await recovery.verifyEmail(link, headers)).toEqual({ outcome: 'done' });
    expect(routed).toEqual([{ path: '/api/auth/verify-email', cookie: null }]);
  });
});
