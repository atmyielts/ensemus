// The public /api/auth handler answers only what the product uses. A Better Auth or plugin upgrade that
// adds an endpoint fails here, until someone decides whether a browser may reach it.
import { describe, expect, it } from 'vitest';
import { createAuth } from './index';
import { AUTH_ENDPOINTS, isPublicAuthRequest, PUBLIC_AUTH_ENDPOINTS } from './endpoints';

const BASE = 'https://ensemus.example.invalid';
const runtime = createAuth({
  // Never connected to: every request below is answered before the database is needed.
  databaseUrl: 'postgres://generated:generated@127.0.0.1:1/none',
  secret: 'generated-endpoint-test-key-never-a-real-credential',
  baseURL: BASE,
  allowSignup: true,
  oidc: {
    providerId: 'company-sso',
    clientId: 'generated',
    clientSecret: 'generated',
    discoveryUrl: 'https://idp.example.invalid/.well-known/openid-configuration',
  },
  mail: {
    seal: () => {
      throw new Error('not used');
    },
  },
});

type Installed = { path?: string; options?: { method?: string | string[] } };
const installed = (Object.values(runtime.auth.api) as Installed[])
  .filter((endpoint) => typeof endpoint.path === 'string')
  .map((endpoint) => ({
    path: endpoint.path!,
    methods: [endpoint.options?.method ?? []].flat(),
  }));

const call = (method: string, path: string) =>
  runtime.auth.handler(
    new Request(`${BASE}/api/auth${path}`, {
      method,
      headers: { origin: BASE, 'content-type': 'application/json' },
      ...(method === 'POST' ? { body: '{}' } : {}),
    }),
  );

describe('the endpoints Better Auth exposes', () => {
  it('are each listed here as public or closed, so an upgrade cannot open one quietly', () => {
    expect(installed.map((endpoint) => endpoint.path).sort()).toEqual(
      Object.keys(AUTH_ENDPOINTS).sort(),
    );
  });

  it('are public only for the methods the installed version answers', () => {
    for (const [path, methods] of PUBLIC_AUTH_ENDPOINTS) {
      const found = installed.find((endpoint) => endpoint.path === path);
      expect(found, path).toBeDefined();
      for (const method of methods) expect(found!.methods, path).toContain(method);
    }
  });

  it('never include one that changes an account, a password or a session', () => {
    for (const path of [
      '/change-email',
      '/change-password',
      '/verify-password',
      '/verify-email',
      '/send-verification-email',
      '/request-password-reset',
      '/reset-password',
      '/reset-password/:token',
      '/update-user',
      '/delete-user',
      '/link-social',
      '/unlink-account',
      '/list-sessions',
      '/get-access-token',
      '/sso/saml2/sp/slo/:providerId',
      '/sso/callback/:providerId',
    ])
      expect(AUTH_ENDPOINTS[path as keyof typeof AUTH_ENDPOINTS], path).toBe('closed');
  });

  it('answer 404 on the public handler when closed, whatever the session or the body', async () => {
    for (const { path, methods } of installed) {
      if (AUTH_ENDPOINTS[path as keyof typeof AUTH_ENDPOINTS] !== 'closed') continue;
      for (const method of methods) {
        const response = await call(method, path.replace(/:[A-Za-z]+/g, 'generated'));
        expect(response.status, `${method} ${path}`).toBe(404);
      }
    }
  });
});

describe('matching a request', () => {
  const allowed = (method: string, path: string) =>
    isPublicAuthRequest(new Request(`${BASE}${path}`, { method }));

  it('lets through what signing in needs', () => {
    expect(allowed('GET', '/api/auth/get-session?disableCookieCache=true')).toBe(true);
    expect(allowed('POST', '/api/auth/sign-in/email')).toBe(true);
    expect(allowed('POST', '/api/auth/sign-in/social')).toBe(true);
    expect(allowed('GET', '/api/auth/callback/company-sso?code=x&state=y')).toBe(true);
    expect(allowed('POST', '/api/auth/sso/saml2/sp/acs/generated-provider_1')).toBe(true);
  });

  it('refuses another method, another place, and a path written to look like a public one', () => {
    for (const [method, path] of [
      ['GET', '/api/auth/sign-in/email'],
      ['POST', '/api/auth/change-email/'],
      ['POST', '/api/auth//change-email'],
      ['POST', '/api/auth/get-session/../change-email'],
      ['POST', '/api/auth/callback/%2e%2e%2fchange-email'],
      ['POST', '/api/auth/callback/a/b'],
      ['POST', '/change-email'],
      ['POST', '/api/authx/get-session'],
      ['GET', '/api/auth'],
    ] as const)
      expect(allowed(method, path), `${method} ${path}`).toBe(false);
  });
});
