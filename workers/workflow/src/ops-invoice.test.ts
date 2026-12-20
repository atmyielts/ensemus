import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { AppError } from '@ensemus/application';
import * as operatorInvoices from '@ensemus/application/saas/operator-invoices';
import { readSecret } from '@ensemus/config';
import { openAppDatabase } from '@ensemus/database';
import { openOperatorDatabase } from '@ensemus/database/operator';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { invoiceCommand } from './ops-invoice';

vi.mock('@ensemus/config', () => ({ readSecret: vi.fn() }));
vi.mock('@ensemus/database/operator', () => ({ openOperatorDatabase: vi.fn() }));
vi.mock('@ensemus/database', async (original) => ({
  ...(await original<typeof import('@ensemus/database')>()),
  openAppDatabase: vi.fn(),
}));
vi.mock('@ensemus/application/saas/operator-invoices', async (original) => ({
  ...(await original<typeof operatorInvoices>()),
  recordOutsidePayment: vi.fn(),
  voidInvoiceAsOperator: vi.fn(),
}));

const folder = resolve(mkdtempSync(join(tmpdir(), 'invoice-command-')));
afterAll(() => {
  if (!folder.startsWith(resolve(tmpdir()) + sep)) throw new Error('TEST_PATH_ESCAPED');
  rmSync(folder, { recursive: true, force: true });
});
const fileWith = (value: unknown) => {
  const path = join(folder, `${randomUUID()}.json`);
  writeFileSync(path, JSON.stringify(value));
  return path;
};
const paid = {
  organizationId: randomUUID(),
  invoiceId: randomUUID(),
  operatorRef: 'test-operator',
  reference: 'GENERATED TRANSFER 1',
  amountMicros: '12340000',
  currency: 'XTS',
  receivedOn: '2026-01-15',
};
const ended = {
  organizationId: paid.organizationId,
  invoiceId: paid.invoiceId,
  operatorRef: 'test-operator',
  reasonCode: 'TEST_VOID',
};
const run = (command: string, value: unknown) =>
  invoiceCommand([command, '--file', fileWith(value)]);
const closeApp = vi.fn(async () => undefined);
const closeOperator = vi.fn(async () => undefined);

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(readSecret).mockReturnValue('generated-test-url');
  vi.mocked(openAppDatabase).mockReturnValue({ db: { app: true }, close: closeApp } as never);
  vi.mocked(openOperatorDatabase).mockReturnValue({
    db: { operator: true },
    close: closeOperator,
  } as never);
  vi.mocked(operatorInvoices.recordOutsidePayment).mockResolvedValue({
    paymentId: randomUUID(),
    outcome: 'recorded',
  });
  vi.mocked(operatorInvoices.voidInvoiceAsOperator).mockResolvedValue('voided');
});

describe('settling an invoice by hand from the command line', () => {
  it('records a payment with every fact from the file', async () => {
    expect(await run('record-payment', paid)).toBe(0);
    expect(operatorInvoices.recordOutsidePayment).toHaveBeenCalledWith(
      { app: true },
      expect.objectContaining({ statePayment: expect.any(Function) }),
      { ...paid, amountMicros: 12_340_000n },
      expect.objectContaining({ releaseTenantAgents: expect.any(Function) }),
    );
    expect(closeApp).toHaveBeenCalledOnce();
    expect(closeOperator).toHaveBeenCalledOnce();
  });

  it('voids an invoice with a reason', async () => {
    expect(await run('void', ended)).toBe(0);
    expect(operatorInvoices.voidInvoiceAsOperator).toHaveBeenCalledWith(
      { app: true },
      expect.objectContaining({ stateVoid: expect.any(Function) }),
      ended,
      expect.objectContaining({ releaseTenantAgents: expect.any(Function) }),
    );
  });

  const without = (key: keyof typeof paid) =>
    Object.fromEntries(Object.entries(paid).filter(([name]) => name !== key));
  it.each([
    ['no reference', 'record-payment', without('reference')],
    ['no amount', 'record-payment', without('amountMicros')],
    ['no currency', 'record-payment', without('currency')],
    ['no date', 'record-payment', without('receivedOn')],
    ['no operator', 'record-payment', without('operatorRef')],
    ['an amount that is a number', 'record-payment', { ...paid, amountMicros: 12_340_000 }],
    ['nothing paid', 'record-payment', { ...paid, amountMicros: '0' }],
    ['a date with a time', 'record-payment', { ...paid, receivedOn: '2026-01-15T10:00:00Z' }],
    ['a day that does not exist', 'record-payment', { ...paid, receivedOn: '2026-02-30' }],
    ['a field nobody asked for', 'record-payment', { ...paid, note: 'x' }],
    ['no file content', 'record-payment', null],
    ['a void with no reason', 'void', { ...ended, reasonCode: undefined }],
    ['a reason in free text', 'void', { ...ended, reasonCode: 'sent by mistake' }],
    ['another command', 'refund', paid],
  ])('refuses %s before it reads a secret or opens a database', async (_what, command, value) => {
    expect(await run(command, value)).toBe(2);
    expect(readSecret).not.toHaveBeenCalled();
    expect(openAppDatabase).not.toHaveBeenCalled();
    expect(openOperatorDatabase).not.toHaveBeenCalled();
  });

  it.each([[], ['void'], ['record-payment', '--file'], ['void', '--other', 'x']])(
    'refuses arguments it does not know: %s',
    async (...args) => {
      expect(await invoiceCommand(args as string[])).toBe(2);
      expect(readSecret).not.toHaveBeenCalled();
    },
  );

  it('answers 2 for a refusal and 1 for a failure, closes both, and logs no amount or reference', async () => {
    const written: string[] = [];
    const out = vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      written.push(String(chunk));
      return true;
    });
    try {
      vi.mocked(operatorInvoices.recordOutsidePayment).mockRejectedValueOnce(
        new AppError('PAYMENT_REFERENCE_USED'),
      );
      expect(await run('record-payment', paid)).toBe(2);
      vi.mocked(operatorInvoices.recordOutsidePayment).mockRejectedValueOnce(
        Object.assign(new Error('generated'), { code: '28P01' }),
      );
      expect(await run('record-payment', paid)).toBe(2);
      vi.mocked(operatorInvoices.recordOutsidePayment).mockRejectedValueOnce(
        new Error('generated'),
      );
      expect(await run('record-payment', paid)).toBe(1);
      expect(await run('record-payment', paid)).toBe(0);
    } finally {
      out.mockRestore();
    }
    expect(closeApp).toHaveBeenCalledTimes(4);
    expect(closeOperator).toHaveBeenCalledTimes(4);
    const text = written.join('');
    expect(text).toContain('PAYMENT_REFERENCE_USED');
    expect(text).not.toContain(paid.amountMicros);
    expect(text).not.toContain(paid.reference);
  });
});
