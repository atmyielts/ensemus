// What an invoice page offers about paying. Pure, so each state is tested without a server. It only
// chooses words: starting a payment checks all of this again, under a lock, so an invoice is never paid
// twice (ADR-032 D4a).
type Options = {
  invoiceStatus: string;
  providers: readonly string[];
  current: { sessionId: string } | null;
};

export type InvoicePaymentStep =
  | 'none'
  | 'resume'
  | 'uncertain'
  | 'processing'
  | 'pay'
  | 'ask_administrator'
  | 'by_arrangement'
  | 'closed';

export function invoicePaymentStep(
  options: Options,
  payments: readonly { status: string }[],
  manageable: boolean,
): InvoicePaymentStep {
  if (options.invoiceStatus === 'uncollectible') return 'closed';
  if (options.invoiceStatus !== 'open') return 'none';
  // A payment that may still take money comes before every way to start another one.
  if (options.current) return 'resume';
  if (payments.some((payment) => payment.status === 'unknown')) return 'uncertain';
  if (
    payments.some((payment) =>
      ['ready', 'sending', 'reconciling', 'succeeded'].includes(payment.status),
    )
  )
    return 'processing';
  if (options.providers.length === 0) return 'by_arrangement';
  return manageable ? 'pay' : 'ask_administrator';
}
