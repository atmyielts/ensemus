// Pieces shared by a client's, project's, person's and team's own page.
import { Label } from '@/components/ui/label';
import type { AccessChange, NamedPerson, WorkLine } from '@ensemus/application';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { NAMES_SHOWN, sentenceOfNames } from '@/lib/relationship-view';
import { SubmitButton } from './submit-button';
import { formatDate, StatusBadge } from './ui';
import { ENGLISH, type Text } from '@/lib/text';

/** Someone's name, leading to their page. With no ID it is only the name, or whatever stands in for it. */
export function PersonLink({
  t = ENGLISH,
  base,
  membershipId,
  name,
  fallback = t('Unknown'),
  className,
}: {
  t?: Text;
  /** The organization's path, `/o/{organizationId}`. */
  base: string;
  membershipId: string | null | undefined;
  name: string | null | undefined;
  fallback?: string;
  className?: string;
}) {
  if (!membershipId || !name) return <>{name ?? fallback}</>;
  return (
    <Link className={className} href={`${base}/people/${membershipId}`}>
      {name}
    </Link>
  );
}

/** Work, most urgent first, with who answers for it and when it is due. */
export function WorkLines({
  t = ENGLISH,
  base,
  work,
  showProject = false,
  showOwner = true,
  label,
}: {
  t?: Text;
  base: string;
  work: readonly WorkLine[];
  showProject?: boolean;
  showOwner?: boolean;
  label: string;
}) {
  return (
    <ul className="list" aria-label={label}>
      {work.map((line) => (
        <li key={line.id}>
          <div>
            <Link href={`${base}/work/${line.id}`}>{line.title}</Link>
            <br />
            <small>
              {[
                showOwner ? t('Owner: {name}', { name: line.ownerName ?? t('unknown') }) : null,
                showProject ? line.projectName : null,
                line.dueAt
                  ? t('Due {date}', { date: formatDate(line.dueAt, t.language) })
                  : t('No due date'),
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
          </div>
          <StatusBadge status={line.status} t={t} />
        </li>
      ))}
    </ul>
  );
}

/** The whole list, when the sentence above it had to stop at the first dozen. */
function EveryName({ people, summary }: { people: readonly NamedPerson[]; summary: string }) {
  if (people.length <= NAMES_SHOWN) return null;
  return (
    <details>
      <summary>{summary}</summary>
      <ul>
        {people.map((person) => (
          <li key={person.membershipId}>{person.name}</li>
        ))}
      </ul>
    </details>
  );
}

/**
 * Who a change lets in or shuts out, by name, and the one button that makes it. Shown before anything
 * happens, and the server refuses the change unless these are still exactly the people affected.
 */
export function ConfirmAccessChange({
  t = ENGLISH,
  action,
  organizationId,
  id,
  change,
  subject,
  fields,
  sentence,
  note,
  confirmLabel,
  cancelHref,
}: {
  t?: Text;
  action: (form: FormData) => Promise<void>;
  organizationId: string;
  id: string;
  change: AccessChange;
  /** What people gain or lose sight of, such as “this client and its projects”. */
  subject: string;
  fields: ReactNode;
  sentence: string;
  note?: string;
  confirmLabel: string;
  cancelHref: string;
}) {
  const { gains, loses } = change;
  return (
    <form className="fields gap-above" action={action} aria-label={confirmLabel}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={change.version} />
      <input type="hidden" name="impact" value={change.impact} />
      {fields}
      <div className="notice flush" role="status">
        <p>{sentence}</p>
        {gains.length > 0 && (
          <p>
            <strong>{t.parts('Will be able to see {subject}:', { subject })}</strong>{' '}
            {sentenceOfNames(gains, t)}.
          </p>
        )}
        {loses.length > 0 && (
          <p>
            <strong>{t.parts('Will no longer see {subject}:', { subject })}</strong>{' '}
            {sentenceOfNames(loses, t)}.
          </p>
        )}
        <EveryName people={gains} summary={t('Everyone who gains sight of it')} />
        <EveryName people={loses} summary={t('Everyone who loses sight of it')} />
        {gains.length === 0 && loses.length === 0 && (
          <p>{t('Nobody gains or loses sight of it.')}</p>
        )}
        <p>
          {t.count(
            change.after,
            '1 person will be able to see it afterwards.',
            '{count} people will be able to see it afterwards.',
          )}
        </p>
        {note && <p>{note}</p>}
      </div>
      <Label className="check">
        <input type="checkbox" name="confirm" value="yes" required />
        {t('I have checked who this affects')}
      </Label>
      <div className="row">
        <SubmitButton>{confirmLabel}</SubmitButton>
        <Link href={cancelHref}>{t('Leave it as it is')}</Link>
      </div>
    </form>
  );
}
