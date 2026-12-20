import { randomUUID } from 'node:crypto';
import type { TenantContext, Tx } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { describe, expect, it, vi } from 'vitest';
import { recordBillingStuckInTx } from './stuck';

const context = createServiceContext(randomUUID());
const setup = () => {
  const values = vi.fn((_row: { dedupeKey: string }) => ({
    onConflictDoNothing: async () => undefined,
  }));
  return { values, tx: { insert: () => ({ values }) } as unknown as Tx };
};
/** How many rows three hours over two days would leave. */
const rowsFor = async (targetRef: string) => {
  const { tx, values } = setup();
  for (const now of ['2026-11-01T01:00:00Z', '2026-11-01T02:00:00Z', '2026-11-02T01:00:00Z'])
    await recordBillingStuckInTx(tx, context, {
      action: 'billing.invoice_refused',
      targetRef,
      reasonCode: 'TEST_REASON',
      now: new Date(now),
    });
  return new Set(values.mock.calls.map(([row]) => row.dedupeKey)).size;
};

describe('a stuck billing item is one audit row', () => {
  it('once for an invoice or a period, and once a day for an organization', async () => {
    expect(await rowsFor(`invoice:${randomUUID()}`)).toBe(1);
    expect(await rowsFor(`billing_period:${randomUUID()}`)).toBe(1);
    expect(await rowsFor(`organization:${context.organizationId}`)).toBe(2);
  });
  it('a busy tenant is not a stuck item, and a person cannot write one', async () => {
    const { tx, values } = setup();
    const stuck = {
      action: 'billing.cycle_blocked',
      targetRef: `organization:${context.organizationId}`,
      reasonCode: 'TENANT_BUSY',
    } as const;
    await recordBillingStuckInTx(tx, context, stuck);
    const person = { actorType: 'user', organizationId: context.organizationId } as TenantContext;
    await expect(
      recordBillingStuckInTx(tx, person, { ...stuck, reasonCode: 'TEST_REASON' }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(values).not.toHaveBeenCalled();
  });
});
