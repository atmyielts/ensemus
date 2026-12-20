import { Card } from '@/components/ui/card';
import { listStarters } from '@ensemus/application/starters';
import { STARTER_KINDS, STARTER_SETS, type StarterKind } from '@ensemus/domain/starters';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { addStarterAction, removeStarterAction } from '@/server/starter-actions';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Example companies');

/** What each set is called and holds, as in the domain's own list, written here so it can be translated. */
const SET_WORDS: Record<StarterKind, { label: string; description: string }> = phrases({
  agency: {
    label: 'Marketing agency',
    description: 'Two example clients and a campaign launch, from brief to report.',
  },
  clinic: {
    label: 'Clinic',
    description:
      'An example of running a clinic’s admin: new-patient forms and supplies. It holds no patient data.',
  },
  shop: {
    label: 'Online shop',
    description: 'An example online shop: a new product line, stock and customer replies.',
  },
});

export default async function ExampleCompaniesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; added?: string; removed?: string; left?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  if (context.role !== 'owner' && context.role !== 'admin') notFound();
  const live = await listStarters(database, context);
  const base = `/o/${organizationId}`;
  const left = query.left !== undefined ? Number.parseInt(query.left, 10) : NaN;

  return (
    <>
      <BackLink href={`${base}/get-started`}>{t('Back to getting started')}</BackLink>
      <PageHead
        title={t('Example companies')}
        description={t(
          "Add a made-up company's clients, project and work to see how Ensemus looks with something in it. Every name starts with “Example”. Nothing is sent to anyone, and no assistant runs.",
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.added === '1' && (
        <p className="notice good" role="status">
          {t('Added. Its work is on your work list.')}
        </p>
      )}
      {query.removed === '1' && (
        <p className="notice good" role="status">
          {t('Removed. Its open work was cancelled and its project and clients were archived.')}
        </p>
      )}
      {Number.isInteger(left) && left > 0 && (
        <p className="notice warn" role="status">
          {t.count(
            left,
            'One item was left as they were, because the usual rules refused the change. Open the example project to see what is still open, then try again.',
            '{count} items were left as they were, because the usual rules refused the change. Open the example project to see what is still open, then try again.',
          )}
        </p>
      )}
      <div className="stack">
        {STARTER_KINDS.map((kind) => {
          const set = STARTER_SETS[kind];
          const label = t(SET_WORDS[kind].label);
          const added = live.find((row) => row.kind === kind);
          return (
            <Card asChild key={kind}>
              <section className="card" aria-labelledby={`starter-${kind}`}>
                <h2 id={`starter-${kind}`}>{label}</h2>
                <p>{t(SET_WORDS[kind].description)}</p>
                <p className="muted">
                  {t('{clients}, one project and {work}, due over the next two weeks.', {
                    clients: t.count(set.clients.length, 'One client', '{count} clients'),
                    work: t.count(set.work.length, 'one piece of work', '{count} pieces of work'),
                  })}
                </p>
                {added ? (
                  <>
                    <p>
                      {t.parts('Added {when}.', {
                        when: formatDateTime(added.installedAt, t.language),
                      })}{' '}
                      <Link href={`${base}/projects/${added.projectId}`}>
                        {t('Open its project')}
                      </Link>
                    </p>
                    <ConfirmForm
                      action={removeStarterAction.bind(null, organizationId)}
                      fields={<input type="hidden" name="id" value={added.id} />}
                      summary={t('Remove')}
                      summaryLabel={t('Remove the example {company}', {
                        company: label.toLowerCase(),
                      })}
                      consequence={t(
                        'Its open work is cancelled and its project and clients are archived. Nothing is deleted, and work someone completed stays completed.',
                      )}
                      confirmLabel={t('Remove it')}
                    />
                  </>
                ) : (
                  <form action={addStarterAction.bind(null, organizationId)}>
                    <input type="hidden" name="kind" value={kind} />
                    <SubmitButton working={t('Adding')}>{t('Add this example')}</SubmitButton>
                  </form>
                )}
              </section>
            </Card>
          );
        })}
      </div>
    </>
  );
}
