// Who can see a client, as one pure rule. It mirrors the database's own (migrations 0209 and 0211), which
// stays the one that decides. This only says beforehand who a change would let in or shut out, so nobody
// widens or narrows a client without being told (UX-16, KNOW-04).
import type { Classification } from './policy';

/** The client a project or a person's access hangs on. `null` is a project with no client. */
export type ClientAudienceFacts = {
  classification: Classification;
  ownerMembershipId: string | null;
  readerMembershipIds: readonly string[];
} | null;

export type AudienceMember = { membershipId: string; role: string };

/** The active people who can see it. No client at all means everyone in the workspace can. */
export function clientAudience(
  client: ClientAudienceFacts,
  activeMembers: readonly AudienceMember[],
): Set<string> {
  const readers = new Set(client?.readerMembershipIds ?? []);
  return new Set(
    activeMembers
      .filter(
        ({ membershipId, role }) =>
          client === null ||
          client.classification === 'public' ||
          client.classification === 'internal' ||
          client.ownerMembershipId === membershipId ||
          readers.has(membershipId) ||
          (client.classification === 'confidential' && (role === 'owner' || role === 'admin')),
      )
      .map(({ membershipId }) => membershipId),
  );
}

export type AudienceChange = {
  /** Can see it after, and cannot now. */
  gains: string[];
  /** Can see it now, and will not after. */
  loses: string[];
  /** How many can see it once the change is made. */
  after: number;
};

export function audienceChange(
  before: ClientAudienceFacts,
  after: ClientAudienceFacts,
  activeMembers: readonly AudienceMember[],
): AudienceChange {
  const now = clientAudience(before, activeMembers);
  const then = clientAudience(after, activeMembers);
  return {
    gains: [...then].filter((id) => !now.has(id)).sort(),
    loses: [...now].filter((id) => !then.has(id)).sort(),
    after: then.size,
  };
}
