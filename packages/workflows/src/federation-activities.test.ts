// RC2 finding 6: a shared file is checked for malware before any of it reaches the other company, and the
// receiver is told when nothing checked it. The bridge and storage are doubles; the real crossing is in
// tests/integration/federation-bridge.test.ts.
import { createHash, randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { inboundObjectKey, outboundObjectKey } from '@ensemus/domain/federation';

const sender = randomUUID();
const receiver = randomUUID();
const itemId = randomUUID();
const grantId = randomUUID();
const bytes = Buffer.from('Generated shared file');
const sha256 = createHash('sha256').update(bytes).digest('hex');
const crossed: Record<string, unknown>[] = [];
const refused: string[] = [];
vi.mock('@ensemus/database/federation', () => ({
  readItemToCross: async () => ({
    itemId,
    kind: 'artifact',
    senderOrganizationId: sender,
    receiverOrganizationId: receiver,
    fileObjectKey: outboundObjectKey(sender, itemId),
    fileSha256: sha256,
    fileSizeBytes: bytes.length,
    fileMimeType: 'text/plain',
  }),
  crossItem: async (_bridge: unknown, input: Record<string, unknown>) => {
    if (refused.length) return 'refused';
    crossed.push(input);
    return 'delivered';
  },
  refuseItem: async (_bridge: unknown, input: { code: string }) => void refused.push(input.code),
  isInboundCopyRemoved: async () => true,
  purgeInboundCopies: async () => [],
}));
const { createFederationActivities } = await import('./federation-activities');

const objects = new Map<string, Buffer>();
const order: string[] = [];
let copy: 'unclaimed' | 'claimed' = 'unclaimed';
const run = (malware: Parameters<typeof createFederationActivities>[0]['malware']) =>
  createFederationActivities({
    bridge: {} as never,
    malware,
    store: {
      get: async (key: string) => {
        const found = objects.get(key);
        if (!found) throw new Error('missing');
        return found;
      },
      putSingleAttempt: async (key: string, body: Buffer) => {
        order.push('copied');
        objects.set(key, body);
      },
      isPhysicallyAbsent: async (key: string) => !objects.has(key),
      deleteForPurge: async () => undefined,
      assertPurgeCapability: async () => undefined,
    } as never,
    followUp: {
      loadItemGrant: async () => ({ grantId, state: 'queued' }),
      prepareSenderFile: async () => 'ready',
      loadFileCopy: async () => copy,
      claimFileCopy: async () => 'admitted',
      observeFileCopy: async () => undefined,
    } as never,
  }).deliverFederationItem({ organizationId: sender, itemId });
const answering = (answer: 'clean' | 'infected' | Error, required = true) => ({
  required,
  scanner: {
    scan: async (body: Uint8Array) => {
      order.push(`scanned ${Buffer.from(body).toString()}`);
      if (answer instanceof Error) throw answer;
      return answer;
    },
  },
});

beforeEach(() => {
  crossed.length = refused.length = order.length = 0;
  copy = 'unclaimed';
  objects.clear();
  objects.set(outboundObjectKey(sender, itemId), bytes);
});

describe('a file shared with another company', () => {
  it('is scanned before it is copied, and arrives marked as checked', async () => {
    expect(await run(answering('clean'))).toBe('delivered');
    expect(order).toEqual([`scanned ${bytes}`, 'copied']);
    expect(crossed).toMatchObject([{ verifiedFile: { sha256 }, fileScan: 'clean' }]);
  });

  it('never leaves the sender when it is infected', async () => {
    expect(await run(answering('infected'))).toBe('refused');
    expect(refused).toEqual(['FILE_INFECTED']);
    expect(objects.has(inboundObjectKey(receiver, itemId))).toBe(false);
    expect(crossed).toEqual([]);
  });

  it('waits when the scanner cannot answer and a check is required', async () => {
    await expect(run(answering(new Error('down')))).rejects.toThrow('FEDERATION_SCAN_UNAVAILABLE');
    expect(order).not.toContain('copied');
    expect(refused).toEqual([]);
  });

  it('crosses unchecked, and says so, with no scanner or when one is optional and silent', async () => {
    expect(await run(null)).toBe('delivered');
    objects.delete(inboundObjectKey(receiver, itemId));
    expect(await run(answering(new Error('down'), false))).toBe('delivered');
    expect(crossed.map((input) => input.fileScan)).toEqual(['not_scanned', 'not_scanned']);
  });

  it('is checked again when an earlier attempt had already copied it', async () => {
    copy = 'claimed';
    objects.set(inboundObjectKey(receiver, itemId), bytes);
    expect(await run(answering('infected'))).toBe('refused');
    expect(crossed).toEqual([]);
  });
});
