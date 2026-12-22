import { listDirectory } from '@ensemus/application';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { randomUUID } from 'node:crypto';
import { SubmitButton } from '@/components/submit-button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import type { Text } from '@/lib/text';
import { askColleagueAction } from '@/server/knowledge-actions';

/**
 * A question the documents do not answer goes to somebody who knows (ADR-083). It becomes ordinary work for that
 * person, so they are told, can answer under it, and nothing new has to be learned or watched.
 */
export async function AskColleague({
  t,
  database,
  context,
  question,
  classification,
}: {
  t: Text;
  database: AppDatabase;
  context: TenantContext;
  question?: string;
  classification: string;
}) {
  const people = (await listDirectory(database, context)).filter(
    (person) => person.status === 'active' && person.membershipId !== context.membershipId,
  );
  if (people.length === 0) return null;
  return (
    <section className="card grid gap-3" aria-labelledby="colleague-heading">
      <div className="grid gap-1">
        <h2 id="colleague-heading" className="m-0">
          {t('Ask a colleague')}
        </h2>
        <p className="m-0">
          {t('They get it as a task and can answer in its comments. You are told when they do.')}
        </p>
      </div>
      <form action={askColleagueAction} className="grid gap-3">
        <input type="hidden" name="organizationId" value={context.organizationId} />
        <input type="hidden" name="requestKey" value={randomUUID()} />
        <input type="hidden" name="classification" value={classification} />
        {question === undefined ? (
          <Label>
            {t('Your question')}
            <Textarea name="question" required maxLength={4000} rows={3} />
          </Label>
        ) : (
          <input type="hidden" name="question" value={question} />
        )}
        <Label className="max-w-80">
          {t('Who may know')}
          <NativeSelect name="membershipId" required defaultValue="">
            <option value="" disabled>
              {t('Choose a person')}
            </option>
            {people.map((person) => (
              <option key={person.membershipId} value={person.membershipId}>
                {person.name}
              </option>
            ))}
          </NativeSelect>
        </Label>
        <div>
          <SubmitButton>{t('Send the question')}</SubmitButton>
        </div>
      </form>
      <small>
        {t(
          'When you have the answer, add it to Knowledge as a document, so nobody has to ask again.',
        )}
      </small>
    </section>
  );
}
