import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { randomUUID } from 'node:crypto';
import { idSchema, AppError } from '@ensemus/application';
import { listStartableSpecs } from '@ensemus/application/process-runs';
import { getProcessSpec } from '@ensemus/application/process-specs';
import Link from 'next/link';
import { ActionLink, BackLink, Empty, PageHead, ClassificationBadge } from '@/components/ui';
import { ProcessStartForm } from '@/components/studio/process-start-form';
import { ClientWords } from '@/components/client-words';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { readyMadeText, stepKindNames, stepOrderText } from '@/lib/process-run-present';
import { getText, titled } from '@/server/language';
import { requireStudio } from '@/server/studio-pages';
export const generateMetadata = titled('Start workflow');
export default async function StartProcessPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ spec?: string; installed?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireStudio(organizationId),
    query = await searchParams,
    base = `/o/${organizationId}/studio/runs`,
    specs = [...(await listStartableSpecs(database, context))],
    parsed = idSchema.safeParse(query.spec);
  let selected: Awaited<ReturnType<typeof getProcessSpec>> | null = null;
  if (parsed.success) {
    try {
      selected = await getProcessSpec(database, context, parsed.data);
    } catch (error) {
      if (!(error instanceof AppError && ['NOT_FOUND', 'FORBIDDEN'].includes(error.code)))
        throw error;
    }
  }
  if (selected && !specs.some((spec) => spec.id === selected.id)) specs.unshift(selected);
  return (
    <OneActionAtATime>
      <BackLink href={base}>{t('Workflow runs')}</BackLink>
      <PageHead
        title={t('Start an approved workflow')}
        description={t(
          'Choose a published workflow, read its steps and give the work a name. Starting it creates real work for the people involved.',
        )}
      />
      {query.installed === '1' && selected && (
        <p role="status" className="notice good">
          {t('The workflow is installed. Read its steps below and name the work to start it.')}
        </p>
      )}
      {query.spec && !selected && (
        <p className="notice">
          {t(
            'That workflow is not available to you, so its details are hidden. Choose one of the workflows you can start.',
          )}
        </p>
      )}
      {selected && selected.spec.steps.length === 0 ? (
        <Empty
          title={t('This version has no steps to run')}
          action={
            <ActionLink href={`/o/${organizationId}/studio/workflows`} variant="secondary">
              {t('Go to workflow drafts')}
            </ActionLink>
          }
        >
          {t('Add steps to its draft, rehearse it and publish a new version first.')}
        </Empty>
      ) : selected ? (
        <ClientWords t={t} areas={['start-workflow']}>
          <ProcessStartForm
            organizationId={organizationId}
            specs={[
              {
                id: selected.id,
                name: readyMadeText(selected.name, t),
                versionNumber: selected.versionNumber,
                classification: selected.classification,
              },
            ]}
            requestKey={randomUUID()}
            selectedSpecId={selected.id}
          />
        </ClientWords>
      ) : specs.length ? (
        <form method="get" className="card fields" aria-label={t('Choose a definition to review')}>
          <Label htmlFor="choose-start-definition">
            <span id="choose-start-definition-label">{t('Workflow')}</span>
            <small id="choose-start-definition-help">
              {t('You will see its steps before anything starts.')}
            </small>
            <NativeSelect
              id="choose-start-definition"
              name="spec"
              required
              defaultValue=""
              aria-labelledby="choose-start-definition-label"
              aria-describedby="choose-start-definition-help"
            >
              <option value="">{t('Choose a workflow')}</option>
              {specs.map((spec) => (
                <option key={spec.id} value={spec.id}>
                  {t('{name} · Version {version}', {
                    name: readyMadeText(spec.name, t),
                    version: spec.versionNumber,
                  })}
                </option>
              ))}
            </NativeSelect>
          </Label>
          <div>
            <button type="submit">{t('Show its steps')}</button>
          </div>
        </form>
      ) : (
        <Empty
          title={t('No published workflows yet')}
          action={<ActionLink href={`${base}/catalog`}>{t('See ready-made workflows')}</ActionLink>}
        >
          {t('Install a ready-made workflow, or build, rehearse and publish one of your own.')}
        </Empty>
      )}

      {selected && (
        <Card asChild>
          <section className="card gap-above-large" aria-labelledby="selected-workflow">
            <div className="spread">
              <h2 id="selected-workflow">
                {t('Its steps: {name}', { name: readyMadeText(selected.name, t) })}
              </h2>
              <ClassificationBadge value={selected.classification} t={t} />
            </div>
            <p className="muted">
              {t(
                'Version {version}. Each step waits for the ones listed with it; steps that do not wait for each other can happen at the same time.',
                { version: selected.versionNumber },
              )}
            </p>
            <ol className="list gap-above">
              {selected.spec.steps.map((step) => (
                <li key={step.key}>
                  <span>
                    <strong>{readyMadeText(step.label, t)}</strong>
                    <br />
                    <small>
                      {t(stepKindNames[step.kind])} ·{' '}
                      {stepOrderText(step.after, selected.spec.steps, t)}
                    </small>
                  </span>
                </li>
              ))}
            </ol>
            <details className="gap-above">
              <summary>{t('Technical details')}</summary>
              <p className="gap-above-small">
                {t.parts('Definition fingerprint: {fingerprint}', {
                  fingerprint: <code>{selected.specSha256}</code>,
                })}
              </p>
              <p>
                {t.parts('Definition identifier: {identifier}', {
                  identifier: <code>{selected.id}</code>,
                })}
              </p>
            </details>
          </section>
        </Card>
      )}
      <p className="muted gap-above-large">
        {selected && (
          <>
            <Link href={`${base}/new`}>{t('Choose another workflow')}</Link> ·{' '}
          </>
        )}
        <Link href={`${base}/catalog`}>{t('Ready-made workflows')}</Link> ·{' '}
        <Link href={`/o/${organizationId}/studio/workflows`}>{t('Workflow drafts')}</Link>
      </p>
    </OneActionAtATime>
  );
}
