// ADR-071: the ways in that need no sign-in meet the same two checks a signed-in person does. The database
// half is proved in tests/integration/public-doors.test.ts.
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';
import { AppError } from '@ensemus/application';
import { passesRestoreLock } from '../../packages/application/src/public-doors';
import { lifecycleServes } from '@ensemus/database/public-doors';

// Importing the real package from outside a server component throws, which is what it is for.
vi.mock('../../apps/web/node_modules/server-only/index.js', () => ({}));

const { assertServing, readPortal, commentAsClient } = vi.hoisted(() => ({
  assertServing: vi.fn(),
  readPortal: vi.fn(),
  commentAsClient: vi.fn(),
}));
vi.mock('../../apps/web/src/server/runtime', () => ({
  getRuntime: () => ({ app: {} }),
  getRestoreGate: () => ({ assertServing }),
}));
vi.mock('@ensemus/application/client-portal', () => ({ readPortal, commentAsClient }));

const ORG = '6f1c2c6e-1111-4111-8111-111111111111';
const { openPortal, commentThroughPortal } = await import('../../apps/web/src/server/portal-door');

describe('a company’s standing', () => {
  it.each([
    ['active', true, true],
    ['read_only', true, false],
    ['suspended', false, false],
    ['offboarding', false, false],
    ['deleted', false, false],
    ['something_new', false, false],
    [undefined, false, false],
  ])('%s: reads %s, writes %s', (lifecycle, reads, writes) => {
    expect(lifecycleServes(lifecycle as never, 'read')).toBe(reads);
    expect(lifecycleServes(lifecycle as never, 'write')).toBe(writes);
  });
});

describe('the restore lock', () => {
  it('is asked about the company the secret named, once it has been found', async () => {
    const lock = vi.fn(async () => undefined);
    expect(await passesRestoreLock(async () => ORG, lock)).toBe(true);
    expect(lock).toHaveBeenCalledWith(
      expect.objectContaining({ organizationId: ORG, actorType: 'service' }),
    );
  });

  it('is not asked about a secret that names nobody', async () => {
    const lock = vi.fn(async () => undefined);
    expect(await passesRestoreLock(async () => null, lock)).toBe(false);
    expect(lock).not.toHaveBeenCalled();
  });

  it('passes its refusal on', async () => {
    const lock = async () => Promise.reject(new AppError('RESTORE_PENDING'));
    await expect(passesRestoreLock(async () => ORG, lock)).rejects.toMatchObject({
      code: 'RESTORE_PENDING',
    });
  });
});

describe('the client portal’s door', () => {
  beforeEach(() => vi.clearAllMocks());

  it('hands the web tier’s own lock to both ways in', async () => {
    readPortal.mockResolvedValue(null);
    commentAsClient.mockResolvedValue(true);
    await openPortal('t');
    await commentThroughPortal('t', { workUnitId: ORG, body: 'x' });
    for (const call of [readPortal.mock.calls[0]!, commentAsClient.mock.calls[0]!]) {
      const context = { organizationId: ORG };
      await (call.at(-1) as (c: unknown) => Promise<void>)(context);
      expect(assertServing).toHaveBeenLastCalledWith(context);
    }
    expect(assertServing).toHaveBeenCalledTimes(2);
  });

  it('looks like a dead link while the company is being restored, and hides no other fault', async () => {
    readPortal.mockRejectedValue(new AppError('RESTORE_PENDING'));
    commentAsClient.mockRejectedValue(new AppError('RESTORE_PENDING'));
    expect(await openPortal('t')).toBeNull();
    expect(await commentThroughPortal('t', { workUnitId: ORG, body: 'x' })).toBe(false);
    readPortal.mockRejectedValue(new Error('down'));
    await expect(openPortal('t')).rejects.toThrow('down');
  });
});

describe('the platform worker’s settings in Compose', () => {
  type Compose = { services: Record<string, { environment?: Record<string, string> }> };
  const compose = (name: string) =>
    parse(readFileSync(`infrastructure/compose/${name}`, 'utf8'), {
      customTags: [{ tag: '!override', collection: 'seq', resolve: (v: unknown) => v }] as never,
    }) as Compose;

  it('can be given the webhook switch, which is off unless someone sets it', () => {
    const { worker } = compose('compose.yaml').services;
    expect(worker!.environment!.ENSEMUS_OUTGOING_WEBHOOKS).toBe(
      '${ENSEMUS_OUTGOING_WEBHOOKS:-off}',
    );
  });

  it('is given the public address wherever web is', () => {
    for (const name of ['compose.yaml', 'compose.public.yaml']) {
      const { web, worker } = compose(name).services;
      expect(web!.environment!.ENSEMUS_PUBLIC_URL, name).toBeTruthy();
      expect(worker!.environment!.ENSEMUS_PUBLIC_URL, name).toBe(
        web!.environment!.ENSEMUS_PUBLIC_URL,
      );
    }
  });
});
