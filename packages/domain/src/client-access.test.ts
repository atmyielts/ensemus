import { describe, expect, it } from 'vitest';
import { audienceChange, clientAudience, type ClientAudienceFacts } from './client-access';

const people = [
  { membershipId: 'owner', role: 'owner' },
  { membershipId: 'admin', role: 'admin' },
  { membershipId: 'holder', role: 'member' },
  { membershipId: 'reader', role: 'member' },
  { membershipId: 'other', role: 'member' },
];
const client = (
  classification: 'public' | 'internal' | 'confidential' | 'restricted',
): ClientAudienceFacts => ({
  classification,
  ownerMembershipId: 'holder',
  readerMembershipIds: ['reader'],
});

describe('who can see a client', () => {
  it.each([
    ['public', ['admin', 'holder', 'other', 'owner', 'reader']],
    ['internal', ['admin', 'holder', 'other', 'owner', 'reader']],
    ['confidential', ['admin', 'holder', 'owner', 'reader']],
    // Being an owner or admin of the organization opens nothing restricted.
    ['restricted', ['holder', 'reader']],
  ] as const)('%s', (classification, expected) => {
    expect([...clientAudience(client(classification), people)].sort()).toEqual(expected);
  });

  it('is everyone when there is no client', () => {
    expect(clientAudience(null, people).size).toBe(people.length);
  });

  it('never counts someone who is not an active member, even as its owner or a named reader', () => {
    expect([...clientAudience(client('restricted'), [people[4]!])]).toEqual([]);
  });

  it('says who gains and who loses sight, and nobody else', () => {
    expect(audienceChange(client('restricted'), client('confidential'), people)).toEqual({
      gains: ['admin', 'owner'],
      loses: [],
      after: 4,
    });
    expect(audienceChange(client('internal'), client('restricted'), people)).toEqual({
      gains: [],
      loses: ['admin', 'other', 'owner'],
      after: 2,
    });
    expect(audienceChange(client('restricted'), null, people).gains).toEqual([
      'admin',
      'other',
      'owner',
    ]);
    expect(audienceChange(client('internal'), client('public'), people)).toMatchObject({
      gains: [],
      loses: [],
    });
  });
});
