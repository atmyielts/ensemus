import { grantAllowedFor, type ScanState } from '@ensemus/domain/knowledge';
import type { Classification } from '@ensemus/domain/policy';
import { ENGLISH, phrases, type Text } from './text';

/** What the malware check of a file found, beside its name on the source page. */
export const MALWARE_CHECK: Readonly<Record<ScanState, string>> = phrases({
  not_scanned: 'Not scanned',
  clean: 'Checked: no malware detected',
  infected: 'Unsafe: malware found',
  scan_failed: 'The check did not finish',
});

export type SharingPerson = { membershipId: string; name: string };
export type SharingTeam = { id: string; name: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Display eligibility only. Submission still validates the principal contract, active tenant
 * membership/team and the source's fresh class in the DAL; an option is never an authority token. */
export function sourceSharingChoiceAllowed(
  classification: Classification,
  choice: string,
): boolean {
  if (choice === 'private') return true;
  if (choice === 'organization') return grantAllowedFor('organization', classification);
  if (choice.startsWith('team:'))
    return uuid.test(choice.slice(5)) && grantAllowedFor('team', classification);
  return uuid.test(choice);
}
export function sourceSharingChoices(
  classification: Classification,
  people: readonly SharingPerson[],
  teams: readonly SharingTeam[],
  t: Text = ENGLISH,
) {
  return [
    { value: 'private', label: t('Only me') },
    ...people.map((person) => ({ value: person.membershipId, label: person.name })),
    ...(grantAllowedFor('team', classification)
      ? teams.map((team) => ({
          value: `team:${team.id}`,
          label: t('Team: {name}', { name: team.name }),
        }))
      : []),
    ...(grantAllowedFor('organization', classification)
      ? [{ value: 'organization', label: t('Everyone in this organization') }]
      : []),
  ];
}
