// Making an API key from its page. The server decides whom a writing key acts as, so a browser without
// JavaScript, or a form that was changed, gets the same answer (ADR-076).
import { beforeEach, describe, expect, it, vi } from 'vitest';

const MAKER = '00000000-0000-4000-8000-000000000001';
const OTHER = '00000000-0000-4000-8000-000000000002';
const createApiKey = vi.hoisted(() => vi.fn());

vi.mock('@ensemus/application/api-keys-and-webhooks', () => ({ createApiKey }));
vi.mock('../../apps/web/src/server/runtime', () => ({
  getRuntime: () => ({ log: { info: () => undefined } }),
  sealSigningSecret: () => undefined,
}));
vi.mock('../../apps/web/src/server/tenant', () => ({
  requireTenant: async () => ({ context: { membershipId: MAKER, role: 'admin' }, database: {} }),
}));

vi.mock('../../apps/web/src/server/language', () => ({ inWords: async (state: unknown) => state }));

const { createApiKeyAction } = await import('../../apps/web/src/server/developer-actions');

const send = (fields: Record<string, string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries({ name: 'Orders', ...fields })) form.set(name, value);
  return createApiKeyAction('org', {}, form);
};

describe('the API key form', () => {
  beforeEach(() => createApiKey.mockReset().mockResolvedValue({ id: 'x', key: 'ens_shown' }));

  it('makes a writing key for the person making it, whoever the form names', async () => {
    for (const fields of [{ membershipId: OTHER }, {}]) {
      expect(await send({ ...fields, canWrite: 'yes' })).toEqual({ secret: 'ens_shown' });
      expect(createApiKey.mock.lastCall?.[2]).toMatchObject({
        membershipId: MAKER,
        canWrite: true,
      });
    }
  });

  it('makes a reading key for the person chosen', async () => {
    await send({ membershipId: OTHER });
    expect(createApiKey.mock.lastCall?.[2]).toMatchObject({
      membershipId: OTHER,
      canWrite: false,
    });
  });
});
