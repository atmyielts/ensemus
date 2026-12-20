import { randomUUID } from 'node:crypto';
import { listBundledCatalog } from '@ensemus/application/process-runs';
import Link from 'next/link';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  PageHead,
} from '@/components/ui';
import { SubmitButton } from '@/components/submit-button';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { readyMadeText } from '@/lib/process-run-present';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireStudio } from '@/server/studio-pages';
import { installWorkflowCatalogAction } from '@/server/process-run-actions';
const needName = phrases({
  email_connector: 'An email connection',
  accounting_connector: 'An accounting connection',
  meeting_notes: 'Meeting notes',
} as const);
export const generateMetadata = titled('Ready-made workflows');
export default async function ProcessCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireStudio(organizationId),
    catalog = await listBundledCatalog(database, context),
    base = `/o/${organizationId}/studio/runs`;
  return (
    <OneActionAtATime>
      <BackLink href={base}>{t('Workflow runs')}</BackLink>
      <PageHead
        title={t('Ready-made workflows')}
        description={t(
          'Workflows that come with Ensemus. Read the steps and what each one needs, then install it to start real work with it.',
        )}
      />
      <ErrorNotice code={(await searchParams).error} t={t} />
      <p className="notice">
        {t(
          'Installing publishes the workflow for your organization, so it asks you to confirm with your second sign-in step if you have not done so recently. Starting one that is already installed does not.',
        )}
      </p>
      {catalog.items.length === 0 ? (
        <Empty
          title={t('No ready-made workflows in this release')}
          action={
            <ActionLink href={`/o/${organizationId}/studio/workflows/new`} variant="secondary">
              {t('Build your own workflow')}
            </ActionLink>
          }
        >
          {t('You can still build a workflow of your own from scratch.')}
        </Empty>
      ) : (
        <ul className="stack studio-cards" aria-label={t('Bundled workflow definitions')}>
          {catalog.items.map((item) => (
            <li className="card" key={item.key}>
              <div className="spread">
                <h2>{readyMadeText(item.name, t)}</h2>
                <span className="row">
                  {item.installed && <span className="badge done">{t('Installed')}</span>}
                  <ClassificationBadge value={item.classification} t={t} />
                </span>
              </div>
              <p>{readyMadeText(item.description, t)}</p>
              <h3 className="gap-above">{t('What it needs')}</h3>
              {item.needs.length ? (
                <ul className="list">
                  {item.needs.map((entry) => (
                    <li key={entry.need}>
                      <span>{t(needName[entry.need])}</span>
                      {entry.met ? (
                        <span className="badge done">{t('Available')}</span>
                      ) : (
                        <span className="badge attention">{t('Not available here')}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t('Nothing beyond the people who do its steps.')}</p>
              )}
              {item.needs.some((entry) => entry.met) && (
                <p className="muted">
                  <small>{t('Each one is checked again when a step uses it.')}</small>
                </p>
              )}
              <div className="divided">
                {item.installed ? (
                  <div className="spread">
                    <span className="muted">
                      {t('Version {version} is installed.', {
                        version: item.installed.versionNumber,
                      })}
                    </span>
                    <ActionLink
                      href={`${base}/new?spec=${encodeURIComponent(item.installed.specId)}`}
                      variant="secondary"
                    >
                      {t('Review {name} before starting', { name: readyMadeText(item.name, t) })}
                    </ActionLink>
                  </div>
                ) : (
                  <form action={installWorkflowCatalogAction}>
                    <input type="hidden" name="organizationId" value={organizationId} />
                    <input type="hidden" name="requestKey" value={randomUUID()} />
                    <input type="hidden" name="processKey" value={item.key} />
                    <SubmitButton className="secondary" working={t('Installing the definition')}>
                      {t('Install {name}', { name: readyMadeText(item.name, t) })}
                    </SubmitButton>
                  </form>
                )}
              </div>
              <details className="gap-above">
                <summary>{t('Technical details')}</summary>
                <p className="gap-above-small">
                  {t.parts('Catalog name: {name}', { name: <code>{item.key}</code> })}
                </p>
                <p>
                  {t.parts('Rehearsal example: {name}', { name: <code>{item.scenarioKey}</code> })}
                </p>
              </details>
            </li>
          ))}
        </ul>
      )}
      <p className="muted gap-above-large">
        {t('Need something different?')}{' '}
        <Link href={`/o/${organizationId}/studio/workflows`}>{t('Build your own workflow')}</Link>
      </p>
    </OneActionAtATime>
  );
}
