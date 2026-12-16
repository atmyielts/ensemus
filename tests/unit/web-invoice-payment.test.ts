// Which of the ways to pay an invoice page offers. Run here, because the web app has no test runner.
import { describe, expect, it } from 'vitest';
import { invoicePaymentStep } from '../../apps/web/src/lib/invoice-payment';

const open = { invoiceStatus: 'open', providers: ['payme'], current: null };

describe('what an invoice offers about paying', () => {
  it('offers checkout to someone who may pay, and names who can to everyone else', () => {
    expect(invoicePaymentStep(open, [], true)).toBe('pay');
    expect(invoicePaymentStep(open, [], false)).toBe('ask_administrator');
  });
  it('explains another way to pay when no online provider takes this invoice', () => {
    expect(invoicePaymentStep({ ...open, providers: [] }, [], true)).toBe('by_arrangement');
    expect(invoicePaymentStep({ ...open, providers: [] }, [], false)).toBe('by_arrangement');
  });
  it('resumes a checkout already open rather than offering a second one', () => {
    const current = { sessionId: 'generated' };
    expect(invoicePaymentStep({ ...open, current }, [{ status: 'sending' }], true)).toBe('resume');
  });
  it.each(['ready', 'sending', 'reconciling', 'succeeded'])(
    'never offers to pay again while a payment is %s',
    (status) => {
      expect(invoicePaymentStep(open, [{ status }], true)).toBe('processing');
    },
  );
  it('asks a person to check when the last result is unknown, before anything else', () => {
    expect(invoicePaymentStep(open, [{ status: 'failed' }, { status: 'unknown' }], true)).toBe(
      'uncertain',
    );
  });
  it('lets someone try again after a payment that did not go through', () => {
    expect(invoicePaymentStep(open, [{ status: 'failed' }, { status: 'cancelled' }], true)).toBe(
      'pay',
    );
  });
  it.each([
    ['paid', 'none'],
    ['void', 'none'],
    ['draft', 'none'],
    ['uncollectible', 'closed'],
  ])('offers nothing to pay on a %s invoice', (invoiceStatus, expected) => {
    expect(invoicePaymentStep({ ...open, invoiceStatus }, [], true)).toBe(expected);
  });
});
