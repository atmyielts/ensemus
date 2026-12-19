// ADR-073 D5: the button for the one sign-in provider an operator sets up for the whole deployment.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { repoRoot } from '../helpers/stack';

const held = vi.hoisted(() => ({
  provider: null as { id: string; name: string } | null,
  handler: vi.fn<(request: Request) => Promise<Response>>(),
  jar: vi.fn(),
}));
vi.mock('../../apps/web/node_modules/server-only/index.js', () => ({}));
const runtime = vi.hoisted(() => () => ({
  getRuntime: () => ({
    auth: { handler: held.handler },
    config: { publicUrl: 'https://ensemus.example.test', allowSignup: false },
    signInProvider: held.provider,
  }),
}));
vi.mock('@/server/runtime', runtime);
vi.mock('../../apps/web/src/server/runtime', runtime);
// The page's parts, as plain elements: what is tested is which of them are there, and what they say.
const plain = vi.hoisted(() => (props: { children?: unknown }) => props.children ?? null);
vi.mock('@/components/ui/label', () => ({ Label: plain }));
vi.mock('@/components/ui/input', () => ({ Input: () => null }));
vi.mock('@/components/kept-field', () => ({ KeptInput: () => null }));
vi.mock('@/components/submit-button', () => ({ SubmitButton: plain }));
vi.mock('@/components/ui', () => ({ Wordmark: () => null }));
vi.mock('@/lib/return-path', () => import('../../apps/web/src/lib/return-path'));
vi.mock('@/server/language', () => ({
  getText: async () => {
    const t = (english: string) => english;
    const parts = (english: string, values: Record<string, unknown>) =>
      english.split(/(\{\w+\})/).map((part) => values[part.slice(1, -1)] ?? part);
    return Object.assign(t, { parts });
  },
  titled: () => async () => ({ title: 'Sign in' }),
}));
vi.mock('@/server/provider-sign-in', () => ({ startProviderSignInAction: async () => undefined }));
vi.mock('@/server/actions', () => ({ signInAction: async () => undefined }));
vi.mock('../../apps/web/node_modules/next/headers.js', () => ({
  cookies: async () => ({ get: () => undefined, set: held.jar }),
  headers: async () => new Headers({ 'user-agent': 'test', authorization: 'never forwarded' }),
}));
vi.mock('../../apps/web/node_modules/next/navigation.js', () => ({
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));

const { renderToStaticMarkup } = createRequire(join(repoRoot, 'apps/web/package.json'))(
  'react-dom/server',
) as { renderToStaticMarkup: (node: unknown) => string };

const { default: SignInPage } = await import('../../apps/web/src/app/sign-in/page');
const { startProviderSignInAction } = await import('../../apps/web/src/server/provider-sign-in');

const INVITE = `/invite/${'a'.repeat(43)}`;
const REFUSED = '/sign-in?provider=refused';
const page = async (query: Record<string, string> = {}) =>
  renderToStaticMarkup(await SignInPage({ searchParams: Promise.resolve(query) }));
const press = async (next?: string) => {
  const form = new FormData();
  if (next) form.set('next', next);
  return startProviderSignInAction(form).then(
    () => 'stayed',
    (error: Error) => error.message.replace(/^to /, ''),
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  held.provider = { id: 'company-sso', name: 'Example ID' };
});

describe('the button on the sign-in page', () => {
  it('is there only when a provider is set up, with its name', async () => {
    expect(await page()).toContain('Continue with Example ID');
    held.provider = null;
    const without = await page({ provider: 'refused' });
    expect(without).not.toContain('Continue with');
    expect(without).not.toContain('did not finish');
  });

  it('keeps an invitation, and says when the provider’s sign-in did not finish', async () => {
    const html = await page({ provider: 'refused', error: 'access_denied', next: INVITE });
    expect(html).toContain('did not finish');
    expect(html).not.toContain('did not match');
    expect(html.split(`value="${INVITE}"`)).toHaveLength(3);
  });
});

describe('pressing it', () => {
  it('goes to the provider, and comes back to the invitation', async () => {
    held.handler.mockResolvedValue(
      Response.json(
        { url: 'https://id.example.test/authorize?state=s' },
        { headers: { 'set-cookie': 'state=generated; Path=/; HttpOnly; Secure' } },
      ),
    );
    expect(await press(INVITE)).toBe('https://id.example.test/authorize?state=s');
    expect(held.jar).toHaveBeenCalledWith('state', 'generated', expect.anything());
    const request = held.handler.mock.calls[0]![0];
    expect(request.url).toBe('https://ensemus.example.test/api/auth/sign-in/social');
    expect(request.headers.get('authorization')).toBeNull();
    expect(await request.json()).toEqual({
      provider: 'company-sso',
      callbackURL: `https://ensemus.example.test${INVITE}`,
      errorCallbackURL: `https://ensemus.example.test${REFUSED}&next=${encodeURIComponent(INVITE)}`,
    });
  });

  it('never carries a return address that is not an invitation', async () => {
    held.handler.mockResolvedValue(Response.json({ url: 'https://id.example.test/a' }));
    await press('https://evil.example');
    expect(await held.handler.mock.calls[0]![0].json()).toMatchObject({
      callbackURL: 'https://ensemus.example.test/',
    });
  });

  it.each([
    ['no provider answer', Response.json({}), REFUSED],
    ['an address without TLS', Response.json({ url: 'http://id.example.test/a' }), REFUSED],
    ['a refusal', Response.json({}, { status: 404 }), REFUSED],
    ['too many tries', Response.json({}, { status: 429 }), '/sign-in?error=rate'],
    ['a restore', Response.json({ code: 'RESTORE_PENDING' }, { status: 503 }), '/restoring'],
  ])('on %s stays here and says so', async (_label, answer, to) => {
    held.handler.mockResolvedValue(answer);
    expect(await press()).toBe(to);
    expect(held.jar).not.toHaveBeenCalled();
  });

  it('starts nothing when none is set up, or when the route fails', async () => {
    held.handler.mockRejectedValue(new Error('down'));
    expect(await press()).toBe(REFUSED);
    held.handler.mockClear();
    held.provider = null;
    expect(await press()).toBe(REFUSED);
    expect(held.handler).not.toHaveBeenCalled();
  });
});
