import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { AppError, getWorkUnit, listDirectory, listWorkUnits } from '@ensemus/application';
import { getOutcomeDraft } from '@ensemus/application/outcomes';
import { BUNDLED_WORKFLOWS } from '@ensemus/packs/bundled';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BackLink, ClassificationBadge, Empty, PageHead, formatDate } from '@/components/ui';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { PreviewForm } from '@/components/experience/preview-form';
import { ExperienceActionForm } from '@/components/experience/action-form';
import { ClientWords } from '@/components/client-words';
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';
import { requireTenant } from '@/server/tenant';
import { confirmOutcomeAction, discardOutcomeAction } from '@/server/experience-actions';
export const generateMetadata = titled('Review an outcome');
/** The checks Ensemus suggests by rule. Once a person rewrites one, it is their own words and stays as written. */
const SUGGESTED_CHECKS: readonly string[] = phrases([
  'File attached; a person checks the requested proposal name and content',
  'File attached; a person checks the requested report name and content',
  'File attached; a person checks the requested brief name and content',
  'File attached; a person checks the requested summary name and content',
  'File attached; a person checks the requested document name and content',
  'File attached; a person checks the requested draft name and content',
  'A person approves the result',
  'The accountable owner confirms the outcome',
]);
/** The workflows that come with Ensemus, as named in packages/packs. */
const WORKFLOW_NAMES: readonly string[] = phrases([
  'Client status update',
  'Meeting actions',
  'Project invoice handoff',
  'New employee onboarding',
  'Opportunity won',
]);
const UNCERTAIN = {
  due_date_unclear: phrase('the missing or unclear date'),
  owner_assumed: phrase('the suggested owner'),
  no_success_criteria: phrase('how success will be checked'),
};
export default async function OutcomePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string; draftId: string }>;
  searchParams: Promise<{ saved?: string; workAfter?: string }>;
}) {
  const t = await getText();
  const { organizationId, draftId } = await params,
    { database, context } = await requireTenant(organizationId),
    base = `/o/${organizationId}`;
  let draft;
  try {
    draft = await getOutcomeDraft(database, context, draftId);
  } catch (error) {
    if (error instanceof AppError && error.code === 'NOT_FOUND') notFound();
    throw error;
  }
  const query = await searchParams,
    p = {
      ...draft.preview,
      successCriteria: draft.preview.successCriteria.map((c) => ({
        ...c,
        label: SUGGESTED_CHECKS.includes(c.label) ? t(c.label) : c.label,
      })),
    },
    people = (await listDirectory(database, context))
      .filter((person) => person.status === 'active')
      .map((person) => ({ id: person.membershipId, name: person.name })),
    page = await listWorkUnits(database, context, {
      limit: 50,
      ...(query.workAfter ? { cursor: query.workAfter } : {}),
    }),
    dependencies = page.items.map((w) => ({ id: w.id, title: w.title }));
  for (const id of p.dependencyWorkUnitIds)
    if (!dependencies.some((w) => w.id === id)) {
      try {
        const w = await getWorkUnit(database, context, id);
        dependencies.push({ id: w.id, title: w.title });
      } catch (error) {
        if (error instanceof AppError && error.code === 'NOT_FOUND') {
          dependencies.push({
            id,
            title: t(
              'Previously selected prerequisite is no longer readable. Remove it, or ask its owner to restore access.',
            ),
          });
        } else throw error;
      }
    }
  const owner =
    people.find((person) => person.id === p.ownerMembershipId)?.name ??
    t('The selected person is no longer active');
  return (
    <ClientWords t={t} areas={['outcome']}>
      <OneActionAtATime>
        <BackLink href={`${base}/compose`}>{t('Your drafts')}</BackLink>
        <PageHead
          title={t('Review your outcome')}
          description={t(
            'Only you can read this preview. Simple rules suggested a starting point; check it, change what you need, and you decide whether to create the work.',
          )}
        />
        {(await searchParams).saved === '1' && (
          <p role="status" className="notice">
            {t('Changes saved. Review this version before creating Work.')}
          </p>
        )}
        <Card asChild>
          <section className="card fields" aria-labelledby="saved-preview">
            <h2 id="saved-preview">{t('Saved preview')}</h2>
            <h3>{p.title}</h3>
            <p className="preserve">{p.objective}</p>
            <dl className="details">
              <div>
                <dt>{t('Accountable owner')}</dt>
                <dd>{owner}</dd>
              </div>
              <div>
                <dt>{t('Due date')}</dt>
                <dd>
                  {!p.dueAt
                    ? t('No date chosen')
                    : t.language === 'en'
                      ? p.dueAt
                      : formatDate(new Date(p.dueAt), t.language)}
                </dd>
              </div>
              <div>
                <dt>{t('Who can see this')}</dt>
                <dd>
                  <ClassificationBadge value={p.classification} t={t} />
                </dd>
              </div>
              <div>
                <dt>{t('Success requirements')}</dt>
                <dd>
                  {p.successCriteria.length ? (
                    <ul>
                      {p.successCriteria.map((c, i) => (
                        <li key={i}>
                          {c.label}
                          {c.kind === 'artifact_named' && (
                            <p className="muted">
                              {t('File attached; a person checks the requested name and content.')}
                            </p>
                          )}
                          {c.kind === 'none' && (
                            <p className="muted">
                              {t('Manual check; this adds no automatic completion test.')}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    t('No additional automatic completion tests.')
                  )}
                </dd>
              </div>
            </dl>
            <p className="notice">
              {t(
                'Creating this work starts nothing by itself: no assistant, workflow or AI model, and nothing is sent outside Ensemus. Its owner chooses how to do it later.',
              )}
            </p>
            {(p.dataAccess.usesAgent || p.dataAccess.reachesExternalService) && (
              <p className="muted">
                {t(
                  p.dataAccess.usesAgent && p.dataAccess.reachesExternalService
                    ? 'Your words or the related workflow suggest possible assistant use and an external action. Those would need their own later authorization.'
                    : p.dataAccess.usesAgent
                      ? 'Your words or the related workflow suggest possible assistant use. Those would need their own later authorization.'
                      : 'Your words or the related workflow suggest an external action. Those would need their own later authorization.',
                )}
              </p>
            )}
            {p.uncertainties.length > 0 && (
              <p className="muted">
                {t('Check {points}.', {
                  points: p.uncertainties.map((u) => t(UNCERTAIN[u])).join(', '),
                })}
              </p>
            )}
          </section>
        </Card>
        {draft.status === 'draft' ? (
          <>
            <PreviewForm
              organizationId={organizationId}
              draft={{ ...draft, preview: p }}
              people={people}
              dependencies={dependencies}
              processes={BUNDLED_WORKFLOWS.map((b) => ({
                key: b.key,
                name: WORKFLOW_NAMES.includes(b.name) ? t(b.name) : b.name,
              }))}
              nextDependenciesHref={
                page.nextCursor
                  ? `${base}/compose/${draft.id}?workAfter=${encodeURIComponent(page.nextCursor)}`
                  : null
              }
            />
            <Card asChild>
              <section className="card fields" aria-labelledby="confirm-outcome">
                <h2 id="confirm-outcome">{t('Create this Work')}</h2>
                <p>
                  {t(
                    'This creates the work exactly as the saved preview above shows it. Save any edits first: changes you have not saved are not included.',
                  )}
                </p>
                <ExperienceActionForm
                  action={confirmOutcomeAction}
                  hidden={{
                    organizationId,
                    draftId: draft.id,
                    version: draft.version,
                    previewSha256: draft.previewSha256,
                  }}
                  label={t('Confirm and create Work')}
                >
                  <Label className="check">
                    <input type="checkbox" name="confirmed" value="yes" required />
                    {t(
                      'I have reviewed the saved owner, who can see it, date and success requirements.',
                    )}
                  </Label>
                </ExperienceActionForm>
                <ExperienceActionForm
                  action={discardOutcomeAction}
                  hidden={{ organizationId, draftId: draft.id, version: draft.version }}
                  label={t('Discard this draft')}
                  buttonClass="secondary"
                />
              </section>
            </Card>
          </>
        ) : draft.status === 'authorized' && draft.workUnitId ? (
          <p className="notice">
            {t('Work was created from this exact preview.')}{' '}
            <Link href={`${base}/work/${draft.workUnitId}`}>{t('Open the Work')}</Link>
          </p>
        ) : (
          <Empty>{t('This private draft was discarded. Nothing was created.')}</Empty>
        )}
      </OneActionAtATime>
    </ClientWords>
  );
}
