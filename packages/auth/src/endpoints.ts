// What a browser may ask of /api/auth. Better Auth and its plugins expose far more than the product uses,
// and a raw endpoint skips what our own forms add: asking for the password again, a limit per person, the
// notice by email, and signing out everywhere else. So every endpoint the installed version has is named
// here, and only the public ones answer. endpoints.test.ts compares this with the installed version, so an
// upgrade that adds one fails until a person decides.
//
// The forms are not affected: they reach Better Auth inside the server, through `createAuth`'s own router.

const GET = ['GET'] as const;
const POST = ['POST'] as const;
const GET_OR_POST = ['GET', 'POST'] as const;
type Methods = typeof GET | typeof POST | typeof GET_OR_POST;

export const AUTH_ENDPOINTS = {
  // Signing in and up, and reading one's own session.
  '/get-session': GET_OR_POST,
  '/sign-in/email': POST,
  '/sign-up/email': POST,
  // Where a failed sign-in with a provider lands.
  '/error': GET,
  // The installation's own OpenID Connect provider, when it has one.
  '/sign-in/social': POST,
  '/callback/:id': GET_OR_POST,
  // Company sign-in. Connecting one's own account asks for the password itself.
  '/sign-in/sso': POST,
  '/sso/link-self': POST,
  '/sso/saml2/sp/metadata': GET,
  '/sso/saml2/sp/acs/:providerId': GET_OR_POST,

  // Offered only through our own forms (account-mail.ts, mfa.ts, sso.ts).
  '/sign-out': 'closed',
  '/change-email': 'closed',
  '/change-password': 'closed',
  '/verify-password': 'closed',
  '/verify-email': 'closed',
  '/send-verification-email': 'closed',
  '/request-password-reset': 'closed',
  '/reset-password': 'closed',
  '/reset-password/:token': 'closed',
  '/two-factor/enable': 'closed',
  '/two-factor/disable': 'closed',
  '/two-factor/generate-backup-codes': 'closed',
  '/two-factor/get-totp-uri': 'closed',
  '/two-factor/send-otp': 'closed',
  '/two-factor/verify-otp': 'closed',
  '/two-factor/verify-totp': 'closed',
  '/two-factor/verify-backup-code': 'closed',
  '/sso/register': 'closed',
  '/sso/providers': 'closed',
  '/sso/get-provider': 'closed',
  '/sso/update-provider': 'closed',
  '/sso/delete-provider': 'closed',
  '/sso/request-domain-verification': 'closed',
  '/sso/verify-domain': 'closed',

  // Not used by the product at all.
  '/ok': 'closed',
  '/update-session': 'closed',
  '/update-user': 'closed',
  '/delete-user': 'closed',
  '/delete-user/callback': 'closed',
  '/list-sessions': 'closed',
  '/revoke-session': 'closed',
  '/revoke-sessions': 'closed',
  '/revoke-other-sessions': 'closed',
  '/link-social': 'closed',
  '/list-accounts': 'closed',
  '/unlink-account': 'closed',
  '/refresh-token': 'closed',
  '/get-access-token': 'closed',
  '/account-info': 'closed',
  '/sso/callback': 'closed',
  '/sso/callback/:providerId': 'closed',
  '/sso/saml2/sp/slo/:providerId': 'closed',
  '/sso/saml2/logout/:providerId': 'closed',
} as const satisfies Record<string, Methods | 'closed'>;

export const PUBLIC_AUTH_ENDPOINTS = Object.entries(AUTH_ENDPOINTS).filter(
  (entry): entry is [string, Methods] => entry[1] !== 'closed',
);

const BASE_PATH = '/api/auth';
/** A provider's ID in a path: one segment, with nothing encoded in it. */
const SEGMENT = '[A-Za-z0-9_-]{1,200}';
const matchers = PUBLIC_AUTH_ENDPOINTS.map(([path, methods]) => ({
  methods: methods as readonly string[],
  pattern: new RegExp(`^${BASE_PATH}${path.replace(/:[A-Za-z]+/g, SEGMENT)}$`),
}));

/** Whether the public handler answers this at all. Anything not written exactly as listed is refused. */
export function isPublicAuthRequest(request: Request): boolean {
  const { pathname } = new URL(request.url);
  return matchers.some(
    ({ methods, pattern }) => methods.includes(request.method) && pattern.test(pathname),
  );
}

export const closedAuthEndpoint = () =>
  new Response('Not Found', { status: 404, headers: { 'cache-control': 'no-store' } });
