import { describe, expect, it } from 'vitest';
import { formatSom, somToTiyin } from './invoice-payment-drafts';

describe('amounts in so’m', () => {
  it('turn into tiyin exactly, as typed', () => {
    expect(somToTiyin('1250000')).toBe(125000000n);
    expect(somToTiyin('1 250 000')).toBe(125000000n);
    expect(somToTiyin('1250000.5')).toBe(125000050n);
    expect(somToTiyin('1250000,05')).toBe(125000005n);
  });

  it('refuse what is not an amount, or less than one so’m', () => {
    for (const bad of ['', 'abc', '-5', '1.234', '0', '0.99', '1e6'])
      expect(somToTiyin(bad)).toBeNull();
  });

  it('read back plainly', () => {
    expect(formatSom(125000000n)).toBe("1 250 000 so'm");
    expect(formatSom(125000050n)).toBe("1 250 000.50 so'm");
  });
});
