import { getAssistantMemory } from '@ensemus/application/assistant-memory';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { phrases } from '@/lib/text';
import { forgetFactAction } from '@/server/assistant-memory-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Assistant memory');

const OUTCOME: Readonly<Record<string, string>> = phrases({
  FORGOTTEN: 'Forgotten.',
  ALREADY_GONE: 'It had already gone.',
  HELD: 'Not forgotten: a legal hold keeps it.',
  STILL_REFERENCED: 'Not forgotten: a newer fact replaced it, and still points to it.',
  FAILED: 'Not forgotten. Ask again later.',
});

const claimText = (claim: unknown) => {
  const text = typeof claim === 'string' ? claim : JSON.stringify(claim);
  return text.length > 200 ? `${text.slice(0, 200)}…` : text;
};

export default async function AssistantMemoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string; after?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const memory = await orNotFound(getAssistantMemory(database, context, query.after));
  const base = `/o/${organizationId}`;
  const pending = new Set(
    memory.requests.filter((r) => r.status === 'pending').map((r) => r.factId),
  );
  return (
    <>
      <BackLink href={`${base}/assistants`}>{t('Assistant work')}</BackLink>
      <PageHead
        title={t('Assistant memory')}
        description={t(
          "Assistants are given your company's verified facts, and nothing else they remember. People propose and review facts in Knowledge. Here you can have a fact forgotten.",
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'requested' && (
        <p className="notice good" role="status">
          {t('Asked. It is forgotten within a minute or so, unless something keeps it.')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="facts-heading">
          <h2 id="facts-heading">{t('What assistants are given')}</h2>
          <p className="muted">
            {t.parts('To check a proposed fact, use {link}.', {
              link: <Link href={`${base}/knowledge/facts`}>{t('Knowledge facts')}</Link>,
            })}
          </p>
          {memory.facts.length === 0 && <p className="muted">{t('No verified facts yet.')}</p>}
          {memory.facts.map((fact) => (
            <div key={fact.id} className="form-section fields">
              <p>
                <strong>{fact.predicate}</strong>: {claimText(fact.claim)}
              </p>
              {pending.has(fact.id) ? (
                <p className="muted">{t('Being forgotten.')}</p>
              ) : (
                <ConfirmForm
                  action={forgetFactAction.bind(null, organizationId)}
                  fields={<input type="hidden" name="factId" value={fact.id} />}
                  summary={t('Forget')}
                  summaryLabel={t('Forget {name}', { name: fact.predicate })}
                  consequence={t(
                    'It is deleted, with its evidence links, and assistants are no longer given it. This cannot be undone.',
                  )}
                  confirmLabel={t('Forget it')}
                  reasonLabel={t('Why')}
                />
              )}
            </div>
          ))}
          {memory.next && (
            <p>
              <Link href={`${base}/automation/memory?after=${encodeURIComponent(memory.next)}`}>
                {t('More facts')}
              </Link>
            </p>
          )}
        </section>
        <section className="card fields" aria-labelledby="forget-heading">
          <h2 id="forget-heading">{t('Asked to forget')}</h2>
          {memory.requests.length === 0 && <p className="muted">{t('Nothing yet.')}</p>}
          <ul>
            {memory.requests.map((request) => (
              <li key={request.id}>
                {formatDateTime(request.requestedAt, t.language)}: {request.reason}.{' '}
                {request.status === 'pending'
                  ? t('Waiting.')
                  : t(OUTCOME[request.resultCode ?? ''] ?? 'Settled.')}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
