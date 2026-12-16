/** Credits as people count them. They are kept in millionths, and no page should ask anyone to convert. */
export function creditText(microcredits: bigint): string {
  const size = microcredits < 0n ? -microcredits : microcredits;
  const whole = new Intl.NumberFormat('en-GB').format(size / 1_000_000n);
  const part = (size % 1_000_000n).toString().padStart(6, '0').replace(/0+$/, '');
  return `${microcredits < 0n ? '-' : ''}${whole}${part ? `.${part}` : ''}`;
}

export const creditAmount = (microcredits: bigint) =>
  `${creditText(microcredits)} ${microcredits === 1_000_000n ? 'credit' : 'credits'}`;
