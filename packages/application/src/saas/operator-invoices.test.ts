import { randomUUID } from 'node:crypto';
import type { AppDatabase } from '@ensemus/database';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createInvoiceStatements,
  recordOutsidePayment,
  voidInvoiceAsOperator,
  type OutsidePayment,
} from './operator-invoices';

const transaction = vi.fn();
const database = { transaction } as unknown as AppDatabase;
const statements = { statePayment: vi.fn(), stateVoid: vi.fn() };
const agents = { haltTenantAgents: vi.fn(), releaseTenantAgents: vi.fn() };
const now = new Date('2026-01-15T12:00:00Z');
const facts: OutsidePayment = {
  organizationId: randomUUID(),
  invoiceId: randomUUID(),
  operatorRef: 'test-operator',
  reference: 'GENERATED-1',
  amountMicros: 10_000n,
  currency: 'XTS',
  receivedOn: '2026-01-15',
};
beforeEach(() => vi.clearAllMocks());

describe('what an operator says is checked before anything is written down', () => {
  it.each([
    ['nothing paid', { amountMicros: 0n }],
    ['less than nothing', { amountMicros: -1n }],
    ['no reference', { reference: '  ' }],
    ['a reference on two lines', { reference: 'a\nb' }],
    ['a currency in small letters', { currency: 'xts' }],
    ['a day nobody has reached', { receivedOn: '2026-01-17' }],
    ['not an invoice', { invoiceId: 'invoice' }],
  ])('refuses %s', async (_what, change) => {
    await expect(
      recordOutsidePayment(database, statements, { ...facts, ...change }, agents, now),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    expect(statements.statePayment).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });

  it('takes a day that has begun somewhere', async () => {
    statements.statePayment.mockRejectedValueOnce(new Error('STOP_HERE'));
    await expect(
      recordOutsidePayment(
        database,
        statements,
        { ...facts, receivedOn: '2026-01-16' },
        agents,
        now,
      ),
    ).rejects.toThrow('STOP_HERE');
  });

  it('opens no transaction when the operator role could not state it', async () => {
    statements.statePayment.mockRejectedValueOnce(new Error('NO_LOGIN'));
    await expect(recordOutsidePayment(database, statements, facts, agents, now)).rejects.toThrow(
      'NO_LOGIN',
    );
    statements.stateVoid.mockRejectedValueOnce(new Error('NO_LOGIN'));
    await expect(
      voidInvoiceAsOperator(
        database,
        statements,
        {
          organizationId: facts.organizationId,
          invoiceId: facts.invoiceId,
          operatorRef: facts.operatorRef,
          reasonCode: 'TEST_VOID',
        },
        agents,
      ),
    ).rejects.toThrow('NO_LOGIN');
    expect(transaction).not.toHaveBeenCalled();
  });

  it('states every fact to the database as a value, never as part of the statement', async () => {
    const execute = vi.fn();
    const reference = `'); drop table generated; --`;
    await createInvoiceStatements({ execute, insert: vi.fn() } as never).statePayment({
      ...facts,
      reference,
    });
    const query = new PgDialect().sqlToQuery(execute.mock.calls[0]![0] as SQL);
    expect(query.sql).not.toContain('drop table');
    expect(query.params).toEqual([
      facts.organizationId,
      facts.invoiceId,
      reference,
      10_000n,
      'XTS',
      '2026-01-15',
      'test-operator',
    ]);
  });
});
