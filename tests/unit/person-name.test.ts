import { describe, expect, it } from 'vitest';
import { MAX_PERSON_NAME, personName } from '@ensemus/application';

describe('a name a person gives themselves', () => {
  it.each([
    ['  Ada   Lovelace ', 'Ada Lovelace'],
    ['Гулнора Каримова', 'Гулнора Каримова'],
    ["O‘tkir O'Neill-Smith", "O‘tkir O'Neill-Smith"],
    ['王小明', '王小明'],
    ['علی\u200Cرضا', 'علی\u200Cرضا'],
    ['éva', 'éva'],
  ])('keeps %j as %j', (typed, kept) => {
    expect(personName(typed)).toBe(kept);
  });
  it.each(['', '   ', '...', 'a‮b', 'a​b', 'a\u0000b', 'x'.repeat(MAX_PERSON_NAME + 1)])(
    'refuses %j',
    (typed) => {
      expect(personName(typed)).toBeNull();
    },
  );
});
