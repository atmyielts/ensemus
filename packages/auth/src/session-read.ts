import type { BetterAuthPlugin } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';

const expires = (cookie: string) => /;\s*max-age=0\s*(;|$)/i.test(cookie);

/**
 * Reading a session never removes a cookie. Better Auth answers a session it does not find by expiring the
 * cookie, but the cookie it was asked about may already have been replaced: turning on an authenticator
 * gives the browser a new session, and a request another tab sent just before then answers just after. Its
 * removal would take the new cookie, and sign the person out. A cookie for a session that is gone opens
 * nothing, and the next sign-in replaces it. Signing out is another endpoint, and a renewed session's
 * cookie is not a removal, so both still reach the browser.
 */
export function keepCookiesOnSessionRead(): BetterAuthPlugin {
  return {
    id: 'ensemus-session-read',
    hooks: {
      after: [
        {
          matcher: (context) => context.path === '/get-session',
          handler: createAuthMiddleware(async (context) => {
            const headers = context.context.responseHeaders;
            if (!headers) return;
            const kept = headers.getSetCookie().filter((cookie) => !expires(cookie));
            headers.delete('set-cookie');
            for (const cookie of kept) headers.append('set-cookie', cookie);
          }),
        },
      ],
    },
  };
}
