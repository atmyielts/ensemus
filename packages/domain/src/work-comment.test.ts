import { describe, expect, it } from 'vitest';
import { canChangeComment, mentionedIn } from './work-comment';

const people = [
  { membershipId: 'ana', name: 'Ana Maria' },
  { membershipId: 'silva', name: 'Ana Maria Silva' },
  { membershipId: 'omar', name: 'Omar' },
  { membershipId: 'sam-1', name: 'Sam Lee' },
  { membershipId: 'sam-2', name: 'Sam Lee' },
];

describe('who a comment names', () => {
  it('finds a full name after @, in any case and next to punctuation', () => {
    expect(mentionedIn('Can you look, @omar? And (@Ana Maria), please.', people)).toEqual([
      'omar',
      'ana',
    ]);
  });
  it('takes the longest name, so a shorter one is not told by accident', () => {
    expect(mentionedIn('@Ana Maria Silva should see this', people)).toEqual(['silva']);
  });
  it('picks nobody when two people share the name', () => {
    expect(mentionedIn('@Sam Lee please', people)).toEqual([]);
  });
  it('leaves email addresses, longer words and unknown names alone', () => {
    expect(mentionedIn('ana@omar @Omari @Nobody @', people)).toEqual([]);
  });
  it('names each person once', () => {
    expect(mentionedIn('@Omar @Omar', people)).toEqual(['omar']);
  });
});

describe('when a comment can be changed', () => {
  it('follows the rule for files', () => {
    expect(canChangeComment('running')).toBe(true);
    expect(canChangeComment('cancelled')).toBe(true);
    expect(canChangeComment('completed')).toBe(false);
    expect(canChangeComment('awaiting_approval')).toBe(false);
  });
});
