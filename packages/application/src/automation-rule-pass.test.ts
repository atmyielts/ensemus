import { describe, expect, it } from 'vitest';
import { keyedId } from './automation-rule-pass';
import { idSchema } from './ids';

describe('a firing’s request key', () => {
  it('is an ID the services accept, the same for the same occurrence, and different otherwise', () => {
    const rule = '11111111-1111-4111-8111-111111111111';
    const one = keyedId(rule, 'overdue:2026-12-18T10:00:00.000Z');
    expect(idSchema.safeParse(one).success).toBe(true);
    expect(keyedId(rule, 'overdue:2026-12-18T10:00:00.000Z')).toBe(one);
    expect(keyedId(rule, 'overdue:2026-12-19T10:00:00.000Z')).not.toBe(one);
    expect(
      keyedId('22222222-2222-4222-8222-222222222222', 'overdue:2026-12-18T10:00:00.000Z'),
    ).not.toBe(one);
  });
});
