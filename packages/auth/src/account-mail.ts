// Account recovery and verification by email (0571). Better Auth makes and checks the tokens: a reset
// token is single use, lives thirty minutes and is stored only as its SHA-256; a verification token is a
// signed, expiring JWT that is stored nowhere. This file only turns Better Auth's "send this" into a row
// in the account mail queue, with the link sealed to the mail worker's key, because the web tier never
// sends mail and never holds a key that could read the link back (ADR-024 D5). Every form goes through
// Better Auth's router, so its limits apply, as `submitCredentials` does for passwords. The raw endpoints are
// closed to browsers (endpoints.ts), so nothing reaches them without what is added here.
import { createHash, randomUUID } from 'node:crypto';
import { verifyJWT } from 'better-auth/crypto';
import {
  claimMailbox,
  clearMailSuppression,
  finishEmailChange,
  type openAuthDatabase,
  queueAccountMail,
  readAuthRestoreAdmission,
  readMailbox,
  reserveReauthentication,
  revokeSessionAssurances,
  type AccountMailKind,
  type SealedLink,
} from '@ensemus/database/auth';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { restoreVerificationTokenIsCurrent } from './restore-admission';

const log = createLogger('auth');

type EnsemusDrizzle = ReturnType<typeof openAuthDatabase>['db'];

/** The same as @ensemus/domain/mail's, which this package does not depend on. A test holds them equal. */
export const ACCOUNT_MAIL_LINK_PURPOSE = 'mail.link';
export const ACCOUNT_MAIL_LINK_SCOPE = '00000000-0000-0000-0000-000000000000';

export const RESET_TOKEN_SECONDS = 30 * 60;
export const VERIFICATION_TOKEN_SECONDS = 24 * 60 * 60;
export const PASSWORD_LENGTH = { min: 12, max: 128 } as const;

/** Present only where the mail worker runs. Without it, nothing promises anyone an email. */
export type AccountMailOptions = {
  /** Seals a link to the mail worker's public key. The web tier cannot open what it seals. */
  seal(input: {
    organizationId: string;
    secretId: string;
    purpose: string;
    plaintext: string;
  }): SealedLink;
};

export const resetPasswordPath = (token: string) => `/reset-password/${encodeURIComponent(token)}`;
export const verifyEmailPath = (token: string) => `/verify-email/${encodeURIComponent(token)}`;

export type VerificationPurpose = 'verify' | 'approve_change' | 'finish_change';

/** A token's claims before anything has checked them. Good for choosing words and nothing else. */
function unverifiedClaims(token: string): Record<string, unknown> {
  try {
    const payload: unknown = JSON.parse(
      Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8'),
    );
    return payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

type VerificationClaims = {
  purpose: VerificationPurpose;
  userId: string;
  /** The account's address when the link was sent. */
  email: string;
  newEmail: string | null;
};

/** What Better Auth signed, or null for anything that is not exactly one of the three links we send. */
function verificationClaims(claims: Record<string, unknown>): VerificationClaims | null {
  const { email, userId, updateTo, requestType } = claims;
  if (typeof email !== 'string' || typeof userId !== 'string') return null;
  if (requestType === undefined && updateTo === undefined)
    return { purpose: 'verify', userId, email, newEmail: null };
  if (typeof updateTo !== 'string') return null;
  if (requestType === 'change-email-confirmation')
    return { purpose: 'approve_change', userId, email, newEmail: updateTo };
  if (requestType === 'change-email-verification')
    return { purpose: 'finish_change', userId, email, newEmail: updateTo };
  return null;
}

type User = { id: string; email: string; name?: string | null; emailVerified?: boolean };

/**
 * Better Auth's mail settings, wired to the queue. A failure is logged as a code and swallowed: a person
 * asking for a reset gets the same answer whether or not an account exists or the queue worked, and a
 * sign-up is not undone because its welcome mail could not be queued.
 */
export function accountMailSettings(
  db: EnsemusDrizzle,
  baseURL: string,
  options: AccountMailOptions,
) {
  async function queue(
    kind: AccountMailKind,
    user: User,
    address: string,
    payload: { link: string; newAddress?: string; account?: string } | null,
    key: string,
  ) {
    const id = randomUUID();
    try {
      await queueAccountMail(db, {
        id,
        kind,
        idempotencyKey: `${kind}:${createHash('sha256').update(key).digest('hex')}`,
        userId: user.id,
        address,
        link: payload
          ? options.seal({
              organizationId: ACCOUNT_MAIL_LINK_SCOPE,
              secretId: id,
              purpose: ACCOUNT_MAIL_LINK_PURPOSE,
              plaintext: JSON.stringify(payload),
            })
          : null,
      });
    } catch (error) {
      log.error('auth.mail_queue_failed', { kind, errorCode: errorCode(error) });
    }
  }

  const passwordChanged = (user: User) =>
    queue('password_changed', user, user.email, null, `${user.id}:${randomUUID()}`);

  return {
    passwordChanged,
    /** Tells the address an account has just left. `user` already has the new one. */
    emailChanged: (user: User, from: string) =>
      queue('email_changed', user, from, null, `${user.id}:${randomUUID()}`),
    emailAndPassword: {
      resetPasswordTokenExpiresIn: RESET_TOKEN_SECONDS,
      // Every session ends, on every device, and the person signs in again with the new password.
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }: { user: User; token: string }) => {
        // Not awaited: an address with an account answers in the same time as one without.
        void queue(
          'password_reset',
          user,
          user.email,
          { link: `${baseURL}${resetPasswordPath(token)}` },
          token,
        );
      },
      onPasswordReset: async ({ user }: { user: User }) => {
        await revokeSessionAssurances(db, user.id).catch((error: unknown) =>
          log.error('auth.reset_assurance_revoke_failed', { errorCode: errorCode(error) }),
        );
        // The reset link came through the mailbox, so it also proves an address nobody had proven. Whatever
        // a stranger set up on the account before that goes first. A failure here is an error to the
        // person, who can ask for another link, and never an address trusted with someone else still in.
        if (user.emailVerified === false)
          await claimMailbox(db, { userId: user.id, email: user.email, passwordHash: null });
        await passwordChanged(user);
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      expiresIn: VERIFICATION_TOKEN_SECONDS,
      sendVerificationEmail: async ({ user, token }: { user: User; token: string }) => {
        // Proving a new address while moving to it, or proving the address someone signed up with.
        const claims = verificationClaims(unverifiedClaims(token));
        const moving = claims?.purpose === 'finish_change';
        await queue(
          moving ? 'email_change_verify' : 'email_verification',
          user,
          user.email,
          // Both say which account this is, so someone who made none can tell that it is not theirs.
          {
            link: `${baseURL}${verifyEmailPath(token)}`,
            account: moving ? claims.email : user.email,
          },
          token,
        );
      },
      afterEmailVerification: async (user: User) => {
        await clearMailSuppression(db, user.email).catch((error: unknown) =>
          log.error('auth.mail_suppression_clear_failed', { errorCode: errorCode(error) }),
        );
      },
    },
    changeEmail: {
      enabled: true,
      // A verified address has to agree first, then the new one proves itself.
      sendChangeEmailConfirmation: async ({
        user,
        newEmail,
        token,
      }: {
        user: User;
        newEmail: string;
        token: string;
      }) => {
        await queue(
          'email_change_confirm',
          user,
          user.email,
          { link: `${baseURL}${verifyEmailPath(token)}`, newAddress: newEmail },
          token,
        );
      },
    },
  };
}

export type RecoveryOutcome =
  'done' | 'invalid' | 'expired' | 'weak' | 'rate_limited' | 'refused' | 'restoring';

/** What following a link would do, for the page to say before anyone presses anything. */
export type VerificationView =
  | { state: 'invalid' | 'expired' | 'restoring' }
  /** The address is confirmed already. There is nothing left to do. */
  | { state: 'settled' }
  | {
      state: 'ready';
      purpose: VerificationPurpose;
      /** The account this is about, by the address it signs in with now. */
      email: string;
      newEmail: string | null;
      /**
       * `confirm`: one press. `password`: nobody here is signed in to this account, so whoever holds the
       * mailbox chooses its password first. `sign_in`: only the account's own session can do this.
       */
      needs: 'confirm' | 'password' | 'sign_in';
    };

const TOO_MANY_REQUESTS = 429;
/** Changing an email address asks for the password again, this many times in this window per person. */
const REAUTH_LIMIT = 5;
const REAUTH_WINDOW_MS = 15 * 60_000;

/**
 * The forms, through Better Auth's router. Each forwards only the headers its limit and its session
 * read, and passes back the cookies a session change made.
 */
export function createAccountRecovery(deps: {
  db: EnsemusDrizzle;
  baseURL: string;
  /** What signs verification links. */
  secret: string;
  handler: (request: Request) => Promise<Response>;
  /** The live session these headers carry, from Better Auth, or null. */
  currentSession: (headers: Headers) => Promise<{ userId: string; sessionId: string } | null>;
  verifyPassword: (password: string, headers: Headers) => Promise<boolean>;
  hashPassword: (password: string) => Promise<string>;
  mail: {
    passwordChanged: (user: User) => Promise<void>;
    emailChanged: (user: User, from: string) => Promise<void>;
  } | null;
}) {
  const origin = new URL(deps.baseURL).origin;
  const call = async (
    path: string,
    incoming: Headers,
    init: { method: 'GET' | 'POST'; body?: unknown; withSession?: boolean },
  ) => {
    const headers = new Headers({ origin });
    if (init.body !== undefined) headers.set('content-type', 'application/json');
    for (const name of ['x-forwarded-for', 'user-agent']) {
      const value = incoming.get(name);
      if (value) headers.set(name, value);
    }
    if (init.withSession) {
      const cookie = incoming.get('cookie');
      if (cookie) headers.set('cookie', cookie);
    }
    return deps.handler(
      new Request(new URL(`/api/auth${path}`, deps.baseURL), {
        method: init.method,
        headers,
        ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      }),
    );
  };
  const codeOf = async (response: Response) =>
    (
      (await response
        .clone()
        .json()
        .catch(() => null)) as { code?: unknown } | null
    )?.code;
  const refusal = async (response: Response): Promise<RecoveryOutcome> => {
    if (response.status === TOO_MANY_REQUESTS) return 'rate_limited';
    const code = await codeOf(response);
    if (code === 'PASSWORD_TOO_SHORT' || code === 'PASSWORD_TOO_LONG') return 'weak';
    if (code === 'TOKEN_EXPIRED') return 'expired';
    if (code === 'INVALID_TOKEN' || code === 'USER_NOT_FOUND') return 'invalid';
    return 'refused';
  };

  /** Checks a link as Better Auth would, and that no restore has happened since it was sent. */
  const openLink = async (
    token: string,
  ): Promise<VerificationClaims | 'invalid' | 'expired' | 'restoring'> => {
    const admission = await readAuthRestoreAdmission(deps.db).catch(() => null);
    if (admission?.phase !== 'admitted') return 'restoring';
    const verified = await verifyJWT<Record<string, unknown>>(token, deps.secret);
    if (!verified) {
      const { exp } = unverifiedClaims(token);
      return typeof exp === 'number' && exp * 1000 <= Date.now() ? 'expired' : 'invalid';
    }
    if (!(await restoreVerificationTokenIsCurrent(token, deps.secret, admission.cutoff)))
      return 'invalid';
    return verificationClaims(verified) ?? 'invalid';
  };

  /** Someone has just proven this address, so notification mail may go to it again. */
  const trusted = (address: string) =>
    clearMailSuppression(deps.db, address).catch((error: unknown) =>
      log.error('auth.mail_suppression_clear_failed', { errorCode: errorCode(error) }),
    );

  const viewOf = async (claims: VerificationClaims, incoming: Headers) => {
    const mailbox = await readMailbox(deps.db, claims.userId);
    if (!mailbox || mailbox.email.toLowerCase() !== claims.email.toLowerCase())
      return { view: { state: 'invalid' } as VerificationView, session: null };
    if (claims.purpose === 'verify' && mailbox.emailVerified)
      return { view: { state: 'settled' } as VerificationView, session: null };
    const session = await deps.currentSession(incoming);
    const own = session?.userId === claims.userId ? session : null;
    // Approving a change only sends one more link, to the new address, which then needs the account's
    // own session. So it is the old mailbox's answer alone, from any browser.
    const needs =
      claims.purpose === 'approve_change' || own
        ? ('confirm' as const)
        : claims.purpose === 'verify' && mailbox.claimable
          ? ('password' as const)
          : ('sign_in' as const);
    const { purpose, email, newEmail } = claims;
    const view: VerificationView = { state: 'ready', purpose, email, newEmail, needs };
    return { view, session: own };
  };

  return {
    /** Always answers `done` unless limited, whether or not anyone has that address. */
    async requestPasswordReset(email: string, incoming: Headers): Promise<RecoveryOutcome> {
      const response = await call('/request-password-reset', incoming, {
        method: 'POST',
        body: { email },
      });
      return response.status === TOO_MANY_REQUESTS ? 'rate_limited' : 'done';
    },

    async resetPassword(token: string, newPassword: string, incoming: Headers) {
      const response = await call('/reset-password', incoming, {
        method: 'POST',
        body: { token, newPassword },
      });
      return response.ok ? ('done' as const) : refusal(response);
    },

    /**
     * Needs the current password, ends every other session and makes a new one for this browser, and
     * tells the person by email that it happened.
     */
    async changePassword(
      input: { userId: string; email: string; name: string; current: string; next: string },
      incoming: Headers,
    ): Promise<{ outcome: RecoveryOutcome; setCookie: string | null }> {
      const response = await call('/change-password', incoming, {
        method: 'POST',
        body: {
          currentPassword: input.current,
          newPassword: input.next,
          revokeOtherSessions: true,
        },
        withSession: true,
      });
      if (!response.ok) {
        const code = await codeOf(response);
        return {
          outcome: code === 'INVALID_PASSWORD' ? 'invalid' : await refusal(response),
          setCookie: null,
        };
      }
      await revokeSessionAssurances(deps.db, input.userId).catch((error: unknown) =>
        log.error('auth.change_assurance_revoke_failed', { errorCode: errorCode(error) }),
      );
      await deps.mail?.passwordChanged({
        id: input.userId,
        email: input.email,
        name: input.name,
      });
      return { outcome: 'done', setCookie: response.headers.get('set-cookie') };
    },

    /**
     * Needs the current password again. Answers `done` whether or not the new address already has an
     * account, so this cannot be used to find out. Nothing changes until the links are followed.
     */
    async changeEmail(
      input: { userId: string; newEmail: string; password: string },
      incoming: Headers,
    ): Promise<RecoveryOutcome> {
      if (!(await reserveReauthentication(deps.db, input.userId, REAUTH_LIMIT, REAUTH_WINDOW_MS)))
        return 'rate_limited';
      if (!(await deps.verifyPassword(input.password, incoming).catch(() => false)))
        return 'invalid';
      const response = await call('/change-email', incoming, {
        method: 'POST',
        body: { newEmail: input.newEmail, callbackURL: '/' },
        withSession: true,
      });
      return response.ok ? 'done' : refusal(response);
    },

    /** Changes the signed-in person's own name, everywhere they are shown. The caller checks the name. */
    async changeName(
      name: string,
      incoming: Headers,
    ): Promise<{ outcome: RecoveryOutcome; setCookie: string | null }> {
      const response = await call('/update-user', incoming, {
        method: 'POST',
        body: { name },
        withSession: true,
      });
      return response.ok
        ? { outcome: 'done', setCookie: response.headers.get('set-cookie') }
        : { outcome: await refusal(response), setCookie: null };
    },

    /** What this link is for, which account it is about and what it needs. Changes nothing. */
    async describeVerification(token: string, incoming: Headers): Promise<VerificationView> {
      const claims = await openLink(token);
      return typeof claims === 'string' ? { state: claims } : (await viewOf(claims, incoming)).view;
    },

    /**
     * Follows a verification link. It proves that whoever follows it reads that mailbox, and never that
     * whoever registered the address does. So it confirms an address by itself only for someone signed in to
     * that same account. For anyone else it changes nothing, and says what to do instead.
     */
    async verifyEmail(
      token: string,
      incoming: Headers,
    ): Promise<{ outcome: RecoveryOutcome | 'password_needed' | 'sign_in_needed' }> {
      const claims = await openLink(token);
      if (typeof claims === 'string') return { outcome: claims };
      const { view, session } = await viewOf(claims, incoming);
      if (view.state === 'settled') return { outcome: 'done' };
      if (view.state !== 'ready') return { outcome: view.state };
      if (view.needs === 'password') return { outcome: 'password_needed' };
      if (view.needs === 'sign_in') return { outcome: 'sign_in_needed' };
      if (claims.purpose === 'finish_change' && claims.newEmail && session) {
        const change = {
          userId: claims.userId,
          sessionId: session.sessionId,
          from: claims.email,
          to: claims.newEmail,
        };
        if ((await finishEmailChange(deps.db, change)) !== 'changed') return { outcome: 'invalid' };
        await trusted(change.to);
        await deps.mail?.emailChanged({ id: change.userId, email: change.to }, change.from);
        return { outcome: 'done' };
      }
      const response = await call(`/verify-email?token=${encodeURIComponent(token)}`, incoming, {
        method: 'GET',
        withSession: claims.purpose === 'verify',
      });
      return { outcome: response.ok ? 'done' : await refusal(response) };
    },

    /**
     * Confirms an address for someone who holds its mailbox and is not signed in to its account, by having
     * them choose the account's password. Everything set up before that is undone (`claimMailbox`), so it
     * makes no difference who registered the address first.
     */
    async claimMailbox(
      token: string,
      password: string,
      incoming: Headers,
    ): Promise<RecoveryOutcome> {
      const claims = await openLink(token);
      if (typeof claims === 'string') return claims;
      if (claims.purpose !== 'verify') return 'invalid';
      const { view } = await viewOf(claims, incoming);
      if (view.state !== 'ready' || view.needs === 'sign_in') return 'invalid';
      if (password.length < PASSWORD_LENGTH.min || password.length > PASSWORD_LENGTH.max)
        return 'weak';
      const { userId, email } = claims;
      const passwordHash = await deps.hashPassword(password);
      if (!(await claimMailbox(deps.db, { userId, email, passwordHash }))) return 'invalid';
      await trusted(email);
      await deps.mail?.passwordChanged({ id: userId, email });
      return 'done';
    },

    /** Sends the signed-in person a fresh verification link. */
    async resendVerification(email: string, incoming: Headers): Promise<RecoveryOutcome> {
      const response = await call('/send-verification-email', incoming, {
        method: 'POST',
        body: { email },
        withSession: true,
      });
      return response.ok ? 'done' : refusal(response);
    },
  };
}

export type AccountRecovery = ReturnType<typeof createAccountRecovery>;
