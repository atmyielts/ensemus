// The real library over its own in-memory store. The last plugin stands where the Next.js cookie plugin
// does, and reads what that one passes on to the browser.
import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';
import { createAuthMiddleware } from 'better-auth/api';
import { beforeEach, describe, expect, it } from 'vitest';
import { keepCookiesOnSessionRead } from './session-read';

let sent: string[] = [];
const browserCookies = {
  id: 'test-only-browser-cookies',
  hooks: {
    after: [
      {
        matcher: () => true,
        handler: createAuthMiddleware(async (context) => {
          sent.push(...(context.context.responseHeaders?.getSetCookie() ?? []));
        }),
      },
    ],
  },
};

const baseURL = 'https://generated-session.example.invalid';
const DAY = 24 * 60 * 60 * 1_000;

async function signedIn(fixed: boolean) {
  // The library replaces these lists as it writes, so they are always read through the store.
  const store: { session: Array<{ expiresAt: Date }>; [table: string]: unknown[] } = {
    user: [],
    session: [],
    account: [],
    verification: [],
  };
  const auth = betterAuth({
    baseURL,
    secret: 'generated-session-read-secret-0123456789',
    database: memoryAdapter(store),
    emailAndPassword: { enabled: true },
    session: { expiresIn: 7 * (DAY / 1_000), updateAge: DAY / 1_000 },
    plugins: [...(fixed ? [keepCookiesOnSessionRead()] : []), browserCookies],
    telemetry: { enabled: false },
  });
  const { headers } = await auth.api.signUpEmail({
    body: {
      name: 'Generated person',
      email: 'person@example.invalid',
      password: 'generated-password-1',
    },
    returnHeaders: true,
  });
  const cookie = headers
    .getSetCookie()
    .map((one) => one.split(';')[0])
    .join('; ');
  expect(store.session).toHaveLength(1);
  sent = [];
  return { auth, store, request: new Headers({ cookie }) };
}
const named = (cookie: string) => cookie.split('=')[0]!.endsWith('session_token');
const removed = () => sent.filter((cookie) => named(cookie) && /max-age=0/i.test(cookie));
const given = () => sent.filter((cookie) => named(cookie) && !/max-age=0/i.test(cookie));

describe('reading a session', () => {
  beforeEach(() => {
    sent = [];
  });

  it('would remove the cookie of a replaced session, as the library does by itself', async () => {
    const { auth, store, request } = await signedIn(false);
    store.session = [];
    expect(await auth.api.getSession({ headers: request })).toBeNull();
    expect(removed()).toHaveLength(1);
  });

  it('refuses a replaced session, and leaves the browser the cookie it has', async () => {
    const { auth, store, request } = await signedIn(true);
    store.session = [];
    expect(await auth.api.getSession({ headers: request })).toBeNull();
    expect(sent).toEqual([]);
    const answer = await auth.handler(
      new Request(`${baseURL}/api/auth/get-session`, { headers: request }),
    );
    expect(await answer.json()).toBeNull();
    expect(answer.headers.getSetCookie()).toEqual([]);
  });

  it('still renews a session that is due', async () => {
    const { auth, store, request } = await signedIn(true);
    store.session[0]!.expiresAt = new Date(Date.now() + 2 * DAY);
    expect(await auth.api.getSession({ headers: request })).not.toBeNull();
    expect(store.session[0]!.expiresAt.getTime()).toBeGreaterThan(Date.now() + 6 * DAY);
    expect(given()).toHaveLength(1);
    expect(removed()).toEqual([]);
  });

  it('still removes the cookie on signing out', async () => {
    const { auth, request } = await signedIn(true);
    await auth.api.signOut({ headers: request });
    expect(removed()).toHaveLength(1);
  });
});
