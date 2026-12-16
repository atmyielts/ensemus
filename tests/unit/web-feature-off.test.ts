import { describe, expect, it } from 'vitest';
import { featureOffWords } from '../../apps/web/src/lib/feature-off';

describe('a feature that is off', () => {
  it('names the person who can turn it on, for each reason', () => {
    expect(featureOffWords('Adding skill packages', 'not_turned_on')).toBe(
      'Adding skill packages isn’t turned on here. Whoever runs Ensemus for you can turn it on.',
    );
    expect(featureOffWords('Adding skill packages', 'not_in_plan')).toMatch(/plan.*owner/i);
  });
});
