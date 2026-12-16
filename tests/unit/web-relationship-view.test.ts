// What the client, project, person and team pages say. Who a change affects has to read as people, and
// every refusal a form on them can meet has to say something better than "something went wrong".
import { describe, expect, it } from 'vitest';
import { messageFor } from '../../apps/web/src/lib/messages';
import { runCodeText } from '../../apps/web/src/lib/process-run-present';
import {
  CLIENT_SEEN_BY,
  CLIENT_VISIBILITY_CHOICES,
  countOf,
  NAMES_SHOWN,
  peopleCount,
  sentenceOfNames,
  visibilityLabel,
} from '../../apps/web/src/lib/relationship-view';

const named = (...names: string[]) => names.map((name) => ({ name }));

describe('naming the people a change affects', () => {
  it('reads as a sentence, however many there are', () => {
    expect(sentenceOfNames([])).toBe('');
    expect(sentenceOfNames(named('Ana'))).toBe('Ana');
    expect(sentenceOfNames(named('Ana', 'Bo'))).toBe('Ana and Bo');
    expect(sentenceOfNames(named('Ana', 'Bo', 'Cy'))).toBe('Ana, Bo and Cy');
  });

  it('says how many more there are, and never drops anyone silently', () => {
    const many = named(...Array.from({ length: NAMES_SHOWN + 3 }, (_, n) => `Person ${n}`));
    expect(sentenceOfNames(many)).toMatch(/Person 0, .* and 3 more$/);
    expect(sentenceOfNames(many.slice(0, NAMES_SHOWN))).not.toContain('more');
  });

  it('counts one person as one', () => {
    expect([peopleCount(0), peopleCount(1), peopleCount(2)]).toEqual([
      '0 people',
      '1 person',
      '2 people',
    ]);
    expect(countOf(1, 'fact', 'facts')).toBe('1 fact');
  });
});

describe('who can see a client', () => {
  it('has words for every choice it offers, and for the one it does not', () => {
    for (const { value } of CLIENT_VISIBILITY_CHOICES) {
      expect(CLIENT_SEEN_BY[value]).toBeDefined();
      expect(visibilityLabel(value)).toContain(value === 'internal' ? 'Everyone' : 'owner');
    }
    expect(visibilityLabel('public')).toBe('Everyone in this workspace');
  });
});

describe('what a refusal says', () => {
  it.each([
    'CLIENT_HAS_OPEN_WORK',
    'PROJECT_HAS_OPEN_WORK',
    'CLIENT_ARCHIVED',
    'PROJECT_ARCHIVED',
    'ACCESS_CHANGE_UNCONFIRMED',
    'MANAGER_CYCLE',
  ])('%s has its own words, with no code in them', (code) => {
    expect(messageFor(code)).not.toBe(messageFor('NO_SUCH_CODE'));
    expect(messageFor(code)).not.toMatch(/[A-Z]_[A-Z]/);
  });

  it.each(['MANAGER_NEEDED', 'MANAGER_LEFT', 'MANAGER_LEFT_UNDECIDED'])(
    'a step stopped by %s says what to do about the manager',
    (code) => {
      expect(runCodeText(code)).not.toBe(runCodeText('NO_SUCH_CODE'));
      expect(runCodeText(code)).toMatch(/manager/);
    },
  );
});
