import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import type { ImportedPersonView } from '@ensemus/application';
import { linkImportedPersonAction } from '@/server/sovereign-actions';
import { ENGLISH, phrases, type Text } from '@/lib/text';
import { SubmitButton } from './submit-button';
import { Empty, formatDate, personLabel } from './ui';

export type LinkCandidate = { membershipId: string; name: string; email: string | null };

const WAS = phrases({
  owner: 'Was an owner where this came from.',
  admin: 'Was an admin where this came from.',
  member: 'Was a member where this came from.',
} as const);

function linkedWords(name: string | undefined, linkedAt: Date | null, t: Text) {
  const date = linkedAt && formatDate(linkedAt, t.language);
  if (name) {
    return date
      ? t('Linked to {name} on {date}.', { name, date })
      : t('Linked to {name}.', { name });
  }
  return date ? t('Linked to a member here on {date}.', { date }) : t('Linked to a member here.');
}

/**
 * People the archive named, none of whom an import made an account for. Someone joins through an ordinary
 * invitation, and an owner says here who they were. A role they had at the source grants nothing.
 */
export function ImportPeople({
  organizationId,
  people,
  candidates,
  everyone,
  t = ENGLISH,
}: {
  organizationId: string;
  people: readonly ImportedPersonView[];
  /** Who could be linked now. */
  candidates: readonly LinkCandidate[];
  /** Everyone here, so that someone already linked still reads as a name. */
  everyone: readonly LinkCandidate[];
  t?: Text;
}) {
  if (people.length === 0) {
    return <Empty>{t('No people have come from an archive yet.')}</Empty>;
  }
  const nameOf = new Map(everyone.map((person) => [person.membershipId, personLabel(person)]));
  return (
    <>
      <p className="muted">
        {t(
          'Invite each person as usual, then link them here. Linking moves what they owned to them, and grants no role: they keep the access they joined with.',
        )}
      </p>
      <ul className="list">
        {people.map((person) => (
          <li key={person.sourceMembershipId} className="block">
            <div>
              <strong>{person.displayName}</strong> <span className="muted">{person.email}</span>
            </div>
            <p className="muted">{t(WAS[person.sourceRole])}</p>
            {person.targetMembershipId ? (
              <p>{linkedWords(nameOf.get(person.targetMembershipId), person.linkedAt, t)}</p>
            ) : candidates.length === 0 ? (
              <p className="muted">{t('Nobody here is free to link yet. Invite them first.')}</p>
            ) : (
              <form className="inline-form gap-above" action={linkImportedPersonAction}>
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="sourceMembershipId" value={person.sourceMembershipId} />
                <Label>
                  {t('Member here')}
                  <NativeSelect name="membershipId" required defaultValue="">
                    <option value="" disabled>
                      {t('Choose someone')}
                    </option>
                    {candidates.map((candidate) => (
                      <option key={candidate.membershipId} value={candidate.membershipId}>
                        {personLabel(candidate)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <SubmitButton
                  className="secondary"
                  label={t('Link {name}', { name: person.displayName })}
                  working={t('Linking')}
                >
                  {t('Link', undefined, 'action')}
                </SubmitButton>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
