// Embedded authentication (ADR-024 D5, ID-03): local accounts and optional OIDC, with no hosted
// identity service, so it works unchanged in an air-gapped install.
import {
  authSchema,
  claimSetupToken,
  openAuthDatabase,
  recordSessionAssurance,
  endSessions,
  readPersonLanguage,
  savePersonLanguage,
  revokeSessionAssurances,
  reserveMfaAttempt,
  readMfaEnrollmentState,
  releaseSetupToken,
  removeSsoProvider,
  storeSsoProvider,
  readSsoProvider,
  recordSsoAssurance,
  createVerifiedInteractiveIdentity,
  RestoreAdmissionDenied,
  isRestoreAdmissionDenied,
} from '@ensemus/database/auth';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { betterAuth, type BetterAuthPlugin } from 'better-auth';
import { APIError } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { hashPassword } from 'better-auth/crypto';
import { genericOAuth } from 'better-auth/plugins';
import { createMfaOperations, mfaPlugins, MFA_PRIVATE_PATHS, MFA_ACCOUNT_LOCKOUT } from './mfa';
import { createMfaAdmission } from './mfa-admission';
import { createPrimaryAuthentication } from './mfa-primary';
import { createSsoOperations, SSO_DISABLED_PATHS, ssoPlugins, type SsoCallbacks } from './sso';
import { createSamlFlow } from './sso-flow';
import { guardSamlRequest } from './sso-request';
import { createOperatorOidcFlow, type OidcTrust } from './oidc-primary';
import { createIdpChallenges } from './idp-challenge';
import { createSamlBrowserFlow } from './saml-browser-flow';
import { createSamlSelfLinkPlugin } from './saml-self-link';
import { createAuthRestoreAdmission } from './restore-admission';
import { keepCookiesOnSessionRead } from './session-read';
import { SAML_BROWSER_COOKIE, samlBrowserCookieValue } from './saml-browser-binding';
import {
  accountMailSettings,
  createAccountRecovery,
  PASSWORD_LENGTH,
  type AccountMailOptions,
} from './account-mail';
import { closedAuthEndpoint, isPublicAuthRequest } from './endpoints';

export {
  type AccountMailOptions,
  type AccountRecovery,
  type RecoveryOutcome,
  type VerificationView,
} from './account-mail';

export type OidcProvider = {
  providerId: string;
  clientId: string;
  clientSecret: string;
  discoveryUrl: string;
};

export type AuthOptions = {
  databaseUrl: string;
  secret: string;
  baseURL: string;
  allowSignup: boolean;
  /** Binds password registration to a live invitation checked by the application. */
  withInvitationRegistration?: (
    input: { token: string; email: string },
    create: (email: string) => Promise<CredentialOutcome>,
  ) => Promise<CredentialOutcome | null>;
  oidc?: OidcProvider;
  /** Trusted application bindings, never assertion-supplied roles or organization IDs. */
  sso?: SsoCallbacks;
  /** Framework plugins, such as Next.js cookies. They run last. */
  plugins?: BetterAuthPlugin[];
  /**
   * Only where the mail worker runs. With it: password reset by email, verified addresses, email change,
   * and a notice when a password changes. Without it, none of these is offered.
   */
  mail?: AccountMailOptions;
};

const log = createLogger('auth');

/**
 * Better Auth logs whole error objects, and an ORM error quotes its SQL and its parameters, which
 * here means email addresses. Only a fixed event and an error code ever leave this function.
 */
export function logSafely(level: string, _message: string, ...args: unknown[]) {
  const error = args.find((arg) => arg instanceof Error);
  const fields = error ? { errorCode: errorCode(error) } : {};
  if (level === 'error') log.error('auth.error', fields);
  else if (level === 'warn') log.warn('auth.warning', fields);
}

export type SetupAccount = { token: string; name: string; email: string; password: string };
export type SetupOutcome = 'created' | 'invalid_token' | 'invalid_details';

export type CredentialForm =
  | { path: '/sign-in/email'; body: { email: string; password: string } }
  | { path: '/sign-up/email'; body: { name: string; email: string; password: string } };

export type CredentialOutcome = {
  outcome: 'accepted' | 'two_factor' | 'refused' | 'rate_limited' | 'restore_pending';
  /** The HTTP status behind the outcome, for the log. */
  status: number;
  /** The cookies to set, which the caller's framework has to pass on to the browser. */
  setCookie: string | null;
};

/** What the limits and the session record read. Nothing else from the form's request is passed on. */
const FORWARDED_HEADERS = ['x-forwarded-for', 'user-agent'];
const TOO_MANY_REQUESTS = 429;

export function createAuth(options: AuthOptions) {
  const { db, close } = openAuthDatabase(options.databaseUrl);
  const mail = options.mail ? accountMailSettings(db, options.baseURL, options.mail) : null;
  let currentOidcTrust: () => Promise<OidcTrust | null> = async () => null;
  const primary = createPrimaryAuthentication(
    db,
    options.secret,
    options.oidc?.providerId,
    options.sso,
    () => currentOidcTrust(),
  );
  const oidcFlow = createOperatorOidcFlow(options.oidc, (input) => primary.recordOidc(input));
  const samlFlow = createSamlFlow(async (input) => {
    if (!options.sso || (await options.sso.completeIdentity(input)) === 'refused') return false;
    if (!(await primary.recordSaml(input))) return false;
    // The signed identity may legitimately have no company membership. That creates no membership,
    // SSO tenant assurance, or MFA bootstrap authority; /sso/complete explains the missing access.
    if (await options.sso?.currentPrimary(input))
      return recordSsoAssurance(db, {
        sessionId: input.sessionId,
        userId: input.userId,
        providerId: input.providerId,
        externalSubject: input.externalSubject,
        expectedSha256: input.boundary,
      });
    return true;
  });
  const samlBrowser = createSamlBrowserFlow({
    database: db,
    secret: options.secret,
    baseURL: options.baseURL,
    providerPrimaryCurrent: (receipt) => primary.selfLinkProviderCurrent(receipt),
  });
  const idpChallenges = createIdpChallenges(
    db,
    options.secret,
    options.baseURL,
    options.oidc?.providerId,
    {
      prepare: (input) => {
        const identity = { userId: input.userId, sessionId: input.sourceSessionId };
        if (input.kind === 'saml') {
          const candidate = samlFlow.candidate();
          return candidate && candidate.providerId === input.providerId
            ? primary.prepareIdpChallenge(identity, { ...candidate, kind: 'saml' })
            : Promise.resolve(null);
        }
        const candidate = oidcFlow.candidate();
        return candidate && candidate.providerId === input.providerId
          ? primary.prepareIdpChallenge(identity, { ...candidate, kind: 'oidc' })
          : Promise.resolve(null);
      },
      finish: (input) => primary.finishIdpChallenge(input),
    },
  );
  const build = (allowSignup: boolean, privateFactorManagement = false) => {
    const native = betterAuth({
      appName: 'Ensemus',
      baseURL: options.baseURL,
      secret: options.secret,
      trustedOrigins: [options.baseURL],
      disabledPaths: [...SSO_DISABLED_PATHS, ...(privateFactorManagement ? [] : MFA_PRIVATE_PATHS)],
      telemetry: { enabled: false },
      logger: { log: logSafely },
      database: drizzleAdapter(db, { provider: 'pg', schema: authSchema, transaction: true }),
      emailAndPassword: {
        enabled: true,
        minPasswordLength: PASSWORD_LENGTH.min,
        maxPasswordLength: PASSWORD_LENGTH.max,
        disableSignUp: !allowSignup,
        ...(mail ? mail.emailAndPassword : {}),
      },
      ...(mail
        ? { emailVerification: mail.emailVerification, user: { changeEmail: mail.changeEmail } }
        : {}),
      // A reset token is kept only as its hash, so a database read finds nothing that would work. Other
      // identifiers stay as they are, because ADR-031's own code reads them by value.
      verification: {
        storeIdentifier: { default: 'plain', overrides: { 'reset-password:': 'hashed' } },
      },
      session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
      databaseHooks: {
        session: {
          create: {
            after: async (session, context) => {
              samlBrowser.observeNativeSession(context?.path, session.userId);
            },
          },
        },
      },
      // Provider tokens are not kept readable in the identity tables.
      account: { encryptOAuthTokens: true },
      rateLimit: {
        enabled: true,
        storage: 'database',
        window: 60,
        max: 100,
        customRules: {
          '/sign-in/email': { window: 60, max: 10 },
          '/sign-up/email': { window: 60, max: 5 },
          '/sso/link-self': { window: 60, max: 5 },
          // Account recovery and verification (0571). The mail queue also limits each address.
          '/request-password-reset': { window: 60 * 60, max: 5 },
          '/reset-password': { window: 60, max: 5 },
          '/change-password': { window: 60, max: 5 },
          '/change-email': { window: 60, max: 3 },
          '/update-user': { window: 60, max: 10 },
          '/send-verification-email': { window: 5 * 60, max: 3 },
          '/verify-email': { window: 60, max: 10 },
        },
      },
      advanced: {
        database: { generateId: 'uuid' },
        useSecureCookies: options.baseURL.startsWith('https://'),
        defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' },
      },
      plugins: [
        createAuthRestoreAdmission(db, options.secret),
        ...(options.oidc && !privateFactorManagement
          ? [
              genericOAuth({
                config: [
                  {
                    providerId: options.oidc.providerId,
                    clientId: options.oidc.clientId,
                    clientSecret: options.oidc.clientSecret,
                    discoveryUrl: options.oidc.discoveryUrl,
                    scopes: ['openid', 'email', 'profile'],
                    pkce: true,
                  },
                ],
              }),
            ]
          : []),
        ...mfaPlugins(privateFactorManagement ? undefined : idpChallenges),
        ...(!privateFactorManagement
          ? ssoPlugins({
              baseURL: options.baseURL,
              ...(options.sso ? { callbacks: options.sso } : {}),
              verified: samlFlow.verified,
              resolveBrowser: samlBrowser.resolve,
            })
          : []),
        ...(!privateFactorManagement ? [samlFlow.plugin] : []),
        ...(!privateFactorManagement
          ? [
              createSamlSelfLinkPlugin({
                database: db,
                baseURL: options.baseURL,
                primary: (input) => primary.selfLinkProof(input),
                nativeStart: (request): Promise<Response> => core.handler(request),
                bindStart: samlBrowser.bindStart,
              }),
            ]
          : []),
        ...(!privateFactorManagement && options.oidc ? [oidcFlow.plugin] : []),
        // Before the framework's cookie plugin, which would send the removal on to the browser.
        keepCookiesOnSessionRead(),
        // Private MFA responses are forwarded only AFTER durable admission and trusted proof.
        // Framework cookie plugins would otherwise mint the browser cookie before that decision.
        ...(privateFactorManagement ? [] : (options.plugins ?? [])),
      ],
    });
    // This eager native initialization may refuse before a request arrives. Handle that owned
    // promise locally; consumers still await the original rejection and admission never falls back.
    void native.$context.catch(() => undefined);
    return native;
  };
  const core = build(options.allowSignup);
  currentOidcTrust = async () =>
    oidcFlow.trust(
      (await core.$context).socialProviders.find(
        (provider) => provider.id === options.oidc?.providerId,
      ),
    );
  /** The whole router, for this package's own forms. Never mounted: see `auth.handler` below. */
  const route = async (request: Request): Promise<Response> => {
    const checked = await guardSamlRequest(request);
    if (checked instanceof Response) return checked;
    try {
      return await samlBrowser.run(checked.request, checked.envelope, async () =>
        samlBrowser.bindStart(
          checked.request,
          await samlFlow.run(
            () => oidcFlow.run(() => idpChallenges.run(() => core.handler(checked.request))),
            checked.envelope,
          ),
        ),
      );
    } catch (error) {
      if (isRestoreAdmissionDenied(error))
        return Response.json(
          {
            code: 'RESTORE_PENDING',
            message: 'This installation is waiting for restore review.',
          },
          { status: 503, headers: { 'cache-control': 'no-store' } },
        );
      if (/\/api\/auth\/(?:callback\/|sso\/saml2\/sp\/acs\/)/.test(new URL(request.url).pathname)) {
        log.error('auth.callback_failed', { errorCode: errorCode(error) });
        return Response.json(
          { code: 'SIGN_IN_UNAVAILABLE', message: 'Sign-in could not be completed.' },
          { status: 500, headers: { 'cache-control': 'no-store' } },
        );
      }
      if (new URL(request.url).pathname === '/api/auth/sign-in/sso') {
        if (error instanceof APIError && error.body?.code === 'SSO_REFUSED')
          return Response.json(
            { code: 'SSO_REFUSED', message: 'Company sign-in could not be completed.' },
            { status: 400, headers: { 'cache-control': 'no-store' } },
          );
        log.error('auth.saml_start_failed', { errorCode: errorCode(error) });
        return Response.json(
          { code: 'SIGN_IN_UNAVAILABLE', message: 'Sign-in could not be completed.' },
          { status: 500, headers: { 'cache-control': 'no-store' } },
        );
      }
      throw error;
    }
  };
  const auth = {
    ...core,
    /** What /api/auth answers: the endpoints in endpoints.ts marked public, and nothing else. */
    handler: async (request: Request): Promise<Response> =>
      isPublicAuthRequest(request) ? route(request) : closedAuthEndpoint(),
  };

  /**
   * Submits a sign-in or sign-up form the way /api/auth receives it. Better Auth applies its rate limit
   * in its router, and `auth.api` goes straight to the endpoint past that, so a form calling `auth.api`
   * could be tried without limit. Going through the router means one limit and one count, whichever way
   * someone arrives. The Server Action has already had its origin checked by Next.js.
   */
  async function submitCredentials(
    form: CredentialForm,
    incoming: Headers,
  ): Promise<CredentialOutcome> {
    return submitCredentialRequest(auth.handler, form, incoming);
  }

  async function submitCredentialRequest(
    handle: (request: Request) => Promise<Response>,
    form: CredentialForm,
    incoming: Headers,
  ): Promise<CredentialOutcome> {
    const headers = new Headers({
      'content-type': 'application/json',
      origin: new URL(options.baseURL).origin,
    });
    for (const name of FORWARDED_HEADERS) {
      const value = incoming.get(name);
      if (value) headers.set(name, value);
    }
    // Preserve only the pending SAML browser proof across this native form adapter. Native
    // password/signup still receives no previous session or arbitrary browser cookies.
    const pendingSaml = samlBrowserCookieValue(incoming.get('cookie'));
    if (pendingSaml) headers.set('cookie', `${SAML_BROWSER_COOKIE}=${pendingSaml}`);
    const response = await handle(
      new Request(new URL(`/api/auth${form.path}`, options.baseURL), {
        method: 'POST',
        headers,
        body: JSON.stringify(form.body),
      }),
    );
    const data =
      response.status === 200 || response.status === 503
        ? ((await response
            .clone()
            .json()
            .catch(() => null)) as { twoFactorRedirect?: unknown; code?: unknown } | null)
        : null;
    return {
      outcome: response.ok
        ? data?.twoFactorRedirect === true
          ? 'two_factor'
          : 'accepted'
        : response.status === TOO_MANY_REQUESTS
          ? 'rate_limited'
          : response.status === 503 && data?.code === 'RESTORE_PENDING'
            ? 'restore_pending'
            : 'refused',
      status: response.status,
      setCookie: response.ok ? response.headers.get('set-cookie') : null,
    };
  }

  // This instance is never mounted. Each entry point proves its grant before using its signup route.
  let privateRegistration: typeof auth | undefined;

  async function registerInvitedAccount(
    account: SetupAccount,
    incoming: Headers,
  ): Promise<CredentialOutcome | null> {
    const name = account.name.trim();
    if (!name || name.length > 200 || account.password.length < 12 || account.password.length > 128)
      return null;
    return (
      options.withInvitationRegistration?.(
        { token: account.token, email: account.email },
        (email) => {
          privateRegistration ??= build(true);
          return submitCredentialRequest(
            privateRegistration.handler,
            {
              path: '/sign-up/email',
              body: { email, name, password: account.password },
            },
            incoming,
          );
        },
      ) ?? null
    );
  }

  /**
   * Makes the one account a setup code is for, and signs that person in (ID-01). The code is taken
   * first, so it cannot be used twice at once, and given back if the account could not be made.
   */
  async function redeemSetupToken(account: SetupAccount, headers: Headers): Promise<SetupOutcome> {
    const claimed = await claimSetupToken(db, account.token);
    if (!claimed) return 'invalid_token';
    try {
      privateRegistration ??= build(true);
      await privateRegistration.api.signUpEmail({
        body: { name: account.name, email: account.email, password: account.password },
        headers,
      });
      log.info('auth.setup_code_used');
      return 'created';
    } catch (error) {
      await releaseSetupToken(db, claimed);
      log.info('auth.setup_code_refused', { errorCode: errorCode(error) });
      return 'invalid_details';
    }
  }

  let factorManagement: typeof auth | undefined;
  const factorRouter = (request: Request) => {
    factorManagement ??= build(false, true);
    return samlBrowser.run(request, undefined, () => factorManagement!.handler(request));
  };
  const mfa = createMfaOperations({
    handler: factorRouter,
    managementHandler: factorRouter,
    baseURL: options.baseURL,
    enrollmentState: (userId) => readMfaEnrollmentState(db, userId),
    record: (proof) => recordSessionAssurance(db, proof),
    reserveAttempt: (userId) => reserveMfaAttempt(db, userId, MFA_ACCOUNT_LOCKOUT),
    admit: createMfaAdmission(db, options.secret),
    revoke: (userId) => revokeSessionAssurances(db, userId),
    prepareEnrollment: (input) => primary.prepareEnrollment(input),
    recordEnrollment: (input, candidate) => primary.recordEnrollment(input, candidate),
    enrollmentCurrent: (input) => primary.enrollmentCurrent(input),
    enrollmentCurrentAfterRotation: (input) => primary.enrollmentCurrentAfterRotation(input),
    completePrimaryAfterFactor: (input) => idpChallenges.complete(input),
  });
  const sso = createSsoOperations({
    baseURL: options.baseURL,
    store: (provider) => storeSsoProvider(db, provider),
    remove: (providerId) => removeSsoProvider(db, providerId),
    provider: (providerId) => readSsoProvider(db, providerId),
    verifiedSession: (input) => primary.verifiedSaml(input),
  });

  /** The sole interactive-context admission: the actual native verifier owns the cookie/session. */
  async function readInteractiveSession(headers: Headers) {
    const current = await auth.api
      .getSession({ headers, query: { disableCookieCache: true } })
      .catch((error: unknown) => {
        if (isRestoreAdmissionDenied(error)) throw new RestoreAdmissionDenied();
        throw error;
      });
    if (!current || current.session.userId !== current.user.id) return null;
    const expiresAt =
      current.session.expiresAt instanceof Date
        ? current.session.expiresAt.getTime()
        : Date.parse(String(current.session.expiresAt));
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
    return {
      identity: createVerifiedInteractiveIdentity({
        userId: current.user.id,
        sessionId: current.session.id,
      }),
      user: {
        id: current.user.id,
        name: current.user.name,
        email: current.user.email,
        emailVerified: current.user.emailVerified,
      },
      session: {
        id: current.session.id,
        userId: current.session.userId,
        expiresAt: current.session.expiresAt,
      },
    };
  }
  const account = createAccountRecovery({
    db,
    baseURL: options.baseURL,
    secret: options.secret,
    handler: route,
    currentSession: async (headers) => {
      const current = await readInteractiveSession(headers);
      return current && { userId: current.user.id, sessionId: current.session.id };
    },
    verifyPassword: async (password, headers) =>
      (await auth.api.verifyPassword({ body: { password }, headers })).status === true,
    hashPassword,
    mail,
  });
  return {
    auth,
    close,
    mfa,
    redeemSetupToken,
    registerInvitedAccount,
    sso,
    submitCredentials,
    readInteractiveSession,
    /** Signs a person out everywhere, before access that was turned off is given back (ADR-072). */
    endSessions: (userId: string) => endSessions(db, userId),
    /** The language a person chose, kept with them so messages can be written in it (ADR-075). */
    language: {
      read: (userId: string) => readPersonLanguage(db, userId),
      save: (userId: string, language: 'en' | 'uz' | 'ru', saving?: { onlyIfUnset?: boolean }) =>
        savePersonLanguage(db, userId, language, saving),
    },
    /** Account recovery and verification. Each fails closed where `mail` was not given. */
    account,
    mailEnabled: mail !== null,
  };
}

export type EnsemusAuth = ReturnType<typeof createAuth>['auth'];
