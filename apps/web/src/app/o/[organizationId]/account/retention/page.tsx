import { Card } from '@/components/ui/card';
import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { listRetentionRules, listRetentionRuns } from '@ensemus/application/saas/retention';
import { BackLink, Empty, formatDateTime, PageHead } from '@/components/ui';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
import { RetentionRuleForm } from './rule-form';
import { getText, titled } from '@/server/language';
import { phrase, phrases } from '@/lib/text';
import { DATA_CATEGORIES } from '@ensemus/saas/lifecycle';
import { ClientWords } from '@/components/client-words';
export const generateMetadata = titled('Retention');
// English shows each name as it is on record, the other languages in their own words.
const categoryWords: Record<string, string> = phrases({
  transaction_records: 'transaction records',
  work_unit_history: 'work unit history',
  raw_files: 'raw files',
  search_indexes: 'search indexes',
  derived_embeddings: 'derived embeddings',
  model_outputs: 'model outputs',
  operational_traces: 'operational traces',
  audit_logs: 'audit logs',
  temporary_debug_captures: 'temporary debug captures',
});
const categoryOf = (value: string) => categoryWords[value] ?? value.replaceAll('_', ' ');
const classificationWords: Record<string, string> = {
  public: phrase('public'),
  internal: phrase('internal'),
  confidential: phrase('confidential'),
  restricted: phrase('restricted'),
};
export default async function RetentionPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireAccountTenant(organizationId);
  const [rules, runs] = await Promise.all([
    orNotFound(listRetentionRules(database, context, {})),
    orNotFound(listRetentionRuns(database, context)),
  ]);
  const outcomes: Record<string, string> = phrases({
    RETENTION_COMPLETED: 'Page completed',
    RETENTION_HELD: 'Held records preserved',
    RETAINED_BY_OTHER_MECHANISM: 'Retained by another mechanism',
    RETAINED_INDEFINITELY: 'Retained indefinitely',
    RETENTION_SOURCE_NOT_WIRED: 'Source is not connected',
    RETENTION_SOURCE_NOT_PAGED: 'Source needs safe paging',
    RETENTION_SOURCE_FAILED: 'Sweep needs attention',
  });
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account`}>{t('Account')}</BackLink>
      <PageHead
        title={t('Data retention')}
        description={t(
          'Retention periods come from your approved policies. With no matching rule, records are kept.',
        )}
      />
      <section className="stack" aria-labelledby="current-retention">
        <h2 id="current-retention">{t('Current rules')}</h2>
        {rules.length === 0 ? (
          <Empty>
            {t(
              'No retention rules have been set. Nothing is automatically deleted by a retention sweep.',
            )}
          </Empty>
        ) : (
          <div className="table-wrap">
            <Table>
              <TableCaption>{t('Approved retention rules')}</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">{t('Data category')}</TableHead>
                  <TableHead scope="col">{t('Classification')}</TableHead>
                  <TableHead scope="col">{t('Keep for')}</TableHead>
                  <TableHead scope="col">{t('Sign-off')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableHead scope="row">{t(categoryOf(rule.dataCategory))}</TableHead>
                    <TableCell>
                      {rule.classification === '*'
                        ? t('Other classifications')
                        : t(classificationWords[rule.classification] ?? rule.classification)}
                    </TableCell>
                    <TableCell>
                      {rule.retainDays === null
                        ? t('Indefinitely')
                        : t.count(rule.retainDays, '{count} days', '{count} days')}
                    </TableCell>
                    <TableCell>{rule.basisRef}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
      <Card asChild>
        <section className="card stack" aria-labelledby="set-retention">
          <h2 id="set-retention">{t('Set a rule')}</h2>
          <ClientWords t={t} areas={['retention-rule', 'account-notice']}>
            <RetentionRuleForm
              organizationId={organizationId}
              categories={DATA_CATEGORIES.map((value) => ({
                value,
                label:
                  value === 'raw_files' ? t('files and comments on work') : t(categoryOf(value)),
              }))}
              classifications={Object.entries(classificationWords).map(([value, label]) => ({
                value,
                label: t(label),
              }))}
            />
          </ClientWords>
        </section>
      </Card>
      <section className="stack" aria-labelledby="retention-history">
        <h2 id="retention-history">{t('Recent sweeps')}</h2>
        {runs.length === 0 ? (
          <Empty>{t('No retention sweep has been recorded.')}</Empty>
        ) : (
          <ul className="list">
            {runs.map((run) => (
              <li key={run.id}>
                <div>
                  <strong>{t(categoryOf(run.dataCategory))}</strong>
                  <p>
                    {outcomes[run.outcomeCode ?? '']
                      ? t(outcomes[run.outcomeCode ?? '']!)
                      : t('In progress', undefined, 'process')}
                    .{' '}
                    {t('{removed} records removed, {held} held.', {
                      removed: run.removed,
                      held: run.held,
                    })}
                  </p>
                  <p className="muted">
                    {run.finishedAt
                      ? formatDateTime(run.finishedAt, t.language)
                      : t('Not finished')}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="muted">
          {t(
            'Record removal blocks access and queues stored bytes for the normal verified purge process. A sweep does not override legal holds.',
          )}
        </p>
      </section>
    </div>
  );
}
