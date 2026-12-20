import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import { randomUUID } from 'node:crypto';
import {
  listModelQualifications,
  listModelWorkloadApprovals,
} from '@ensemus/application/knowledge/model-jobs';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import {
  ActionLink,
  BackLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  formatDate,
  PageHead,
} from '@/components/ui';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { approveWorkloadAction, revokeWorkloadAction } from '../actions';
import { CLASS_LABEL } from '../model-form';
import { ModelBoundsFields } from '../model-bounds-fields';
import {
  limitText,
  PURPOSE_LABEL,
  scopeText,
  WORKLOAD_LABEL,
  workloadState,
} from '../workload-form';

export const generateMetadata = titled('Knowledge workload approvals');

export default async function ModelWorkloadsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; after?: string; qualification_after?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { database, context } = await requireTenant(organizationId);
  if (!can(context.role, 'model.activate') || !can(context.role, 'budget.manage')) notFound();
  const [approvals, qualifications] = await Promise.all([
    listModelWorkloadApprovals(database, context, query.after),
    listModelQualifications(
      database,
      context,
      query.qualification_after ? { after: query.qualification_after } : {},
    ),
  ]);
  const usable = qualifications.items.filter((q) => q.usable);
  return (
    <>
      <BackLink href={`/o/${organizationId}/settings/models`}>{t('All models')}</BackLink>
      <PageHead
        title={t('Knowledge workload approvals')}
        description={t(
          'Let one kind of Knowledge work (a workload, such as search indexing or answering questions) use models that passed their tests, within limits you set and until a date you choose.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      <p className="notice" role="status">
        {t(
          'Without a usable approval, search matches words only and paid AI generation is refused. An approval is a ceiling, not a promise to spend: access, model rules, the company budget and the model’s availability are still checked on every call.',
        )}
      </p>
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="workload-history-heading">
            <h2 id="workload-history-heading">{t('Recorded approvals')}</h2>
            {!approvals.items.length ? (
              <Empty title={t('No approvals yet')}>
                {t('Approvals you record below are listed here, with their limits and expiry.')}
              </Empty>
            ) : (
              <ul className="list">
                {approvals.items.map((approval) => (
                  <li key={approval.id} className="block">
                    <div className="stack">
                      <div className="spread">
                        <strong>{t(WORKLOAD_LABEL[approval.kind] ?? approval.kind)}</strong>
                        <span className="badge">{t(workloadState(approval))}</span>
                      </div>
                      <dl className="facts">
                        <div>
                          <dt>{t('Approval reference')}</dt>
                          <dd>{approval.id}</dd>
                        </div>
                        <div>
                          <dt>{t('Scope')}</dt>
                          <dd>
                            {scopeText(approval.scope, t)}
                            {approval.sourceId
                              ? ` · ${approval.sourceId}`
                              : approval.connectionId
                                ? ` · ${approval.connectionId}`
                                : ''}
                          </dd>
                        </div>
                        <div>
                          <dt>{t('Highest permitted classification')}</dt>
                          <dd>
                            <ClassificationBadge value={approval.maxClassification} t={t} />
                          </dd>
                        </div>
                        <div>
                          <dt>{t('Purposes')}</dt>
                          <dd>
                            {approval.purposes
                              .map((p) => t(PURPOSE_LABEL[p as keyof typeof PURPOSE_LABEL] ?? p))
                              .join(', ')}
                          </dd>
                        </div>
                        <div>
                          <dt>{t('Expires')}</dt>
                          <dd>{formatDate(new Date(approval.expiresAt), t.language)}</dd>
                        </div>
                        <div>
                          <dt>{t('Per-job ceilings')}</dt>
                          <dd>
                            {t(
                              '{calls} calls; {tokens} total tokens; {cost} micro-USD; {seconds} seconds',
                              {
                                calls: limitText(approval.maxCalls, t.language),
                                tokens: limitText(approval.maxTotalTokens, t.language),
                                cost: limitText(approval.maxCostMicros, t.language),
                                seconds: limitText(approval.timeoutSeconds, t.language),
                              },
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt>{t('Per-call token ceilings')}</dt>
                          <dd>
                            {t('{input} input; {output} output', {
                              input: limitText(approval.maxInputTokens, t.language),
                              output: limitText(approval.maxOutputTokens, t.language),
                            })}
                          </dd>
                        </div>
                        <div>
                          <dt>{t('Capability evidence')}</dt>
                          <dd>
                            <ul>
                              {approval.qualifications.map((q) => (
                                <li key={q.id}>
                                  {q.id}
                                  {q.usable ? '' : ` · ${t('unavailable')}`}
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                      </dl>
                      {!approval.revokedAt && (
                        <ConfirmForm
                          action={revokeWorkloadAction}
                          fields={
                            <>
                              <input type="hidden" name="organizationId" value={organizationId} />
                              <input type="hidden" name="approvalId" value={approval.id} />
                            </>
                          }
                          summary={t('Revoke approval')}
                          summaryLabel={t('Revoke approval {reference}', {
                            reference: approval.id,
                          })}
                          consequence={t(
                            'Stop new model calls under this approval. Calls already sent may still settle. Revocation does not erase usage or retry an unknown outcome.',
                          )}
                          confirmLabel={t('Revoke approval')}
                          confirmFullLabel={t('Confirm revocation of {reference}', {
                            reference: approval.id,
                          })}
                        />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {approvals.nextCursor && (
              <p className="link-line">
                <Link href={`?after=${approvals.nextCursor}#workload-history-heading`}>
                  {t('More approvals')}
                </Link>
              </p>
            )}
          </section>
        </Card>
        <Card asChild>
          <section className="card" aria-labelledby="approve-workload-heading">
            <h2 id="approve-workload-heading">{t('Approve a bounded workload')}</h2>
            <p className="muted">
              {t(
                'Only current, passed capability evidence (a model’s test result for one use) can be chosen. Approving needs a recent sign-in that meets your company sign-in rules, and a fresh code from your authenticator app. Revoking does not need a new code.',
              )}
            </p>
            {!usable.length ? (
              <Empty
                title={t('No tested models to choose from')}
                action={
                  <ActionLink variant="secondary" href={`/o/${organizationId}/settings/models`}>
                    {t('Qualify a model')}
                  </ActionLink>
                }
              >
                {t('Test a model for a use first, and its result can be chosen here.')}
              </Empty>
            ) : (
              <form className="fields gap-above" action={approveWorkloadAction}>
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="requestKey" value={randomUUID()} />
                <Label>
                  {t('Workload', undefined, 'approval')}
                  <NativeSelect name="kind" defaultValue="" required>
                    <option value="" disabled>
                      {t('Choose a workload')}
                    </option>
                    {Object.entries(WORKLOAD_LABEL).map(([v, label]) => (
                      <option key={v} value={v}>
                        {t(label)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <Label>
                  {t('Scope')}
                  <NativeSelect name="scope" defaultValue="" required>
                    <option value="" disabled>
                      {t('Choose a scope')}
                    </option>
                    <option value="organization">
                      {t('Organization · search, answers or agent evidence')}
                    </option>
                    <option value="source">{t('One source · document indexing')}</option>
                    <option value="connection">{t('One connection · document indexing')}</option>
                  </NativeSelect>
                </Label>
                <Label>
                  {t('Source reference')}
                  <Input name="sourceId" maxLength={36} />
                  <small>
                    {t('Required only for source scope. Leave the connection reference blank.')}
                  </small>
                </Label>
                <Label>
                  {t('Connection reference')}
                  <Input name="connectionId" maxLength={36} />
                  <small>
                    {t('Required only for connection scope. Leave the source reference blank.')}
                  </small>
                </Label>
                <fieldset className="group">
                  <legend>{t('Permitted purposes')}</legend>
                  <div className="option-grid">
                    {Object.entries(PURPOSE_LABEL).map(([value, label]) => (
                      <Label key={value} className="check">
                        <input type="checkbox" name="purposes" value={value} />
                        {t(label)}
                      </Label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="group">
                  <legend>{t('Exact capability evidence')}</legend>
                  <div className="choice-list">
                    {usable.map((q) => (
                      <Label key={q.id} className="choice">
                        <input type="checkbox" name="qualificationIds" value={q.id} />
                        <strong>
                          {t('{model} · version {version} · {purpose} · {protocol}', {
                            model: q.profileAlias,
                            version: q.profileVersion,
                            purpose:
                              t.language === 'en'
                                ? q.purpose
                                : t(
                                    PURPOSE_LABEL[q.purpose as keyof typeof PURPOSE_LABEL] ??
                                      q.purpose,
                                  ),
                            protocol: q.protocol,
                          })}
                          {q.dimension === null
                            ? ''
                            : ` · ${t('{dimension} dimensions / {space}', {
                                dimension: q.dimension,
                                space: String(q.vectorSpaceVersion),
                              })}`}
                        </strong>
                        <small className="technical-reference">{q.id}</small>
                      </Label>
                    ))}
                  </div>
                  <p className="muted">
                    {t(
                      'Select evidence for every permitted purpose. A later profile change makes that evidence unavailable; it never moves this approval to another model.',
                    )}
                  </p>
                </fieldset>
                <Label>
                  {t('Highest permitted classification')}
                  <NativeSelect name="maxClassification" required defaultValue="">
                    <option value="" disabled>
                      {t('Choose a classification')}
                    </option>
                    {Object.entries(CLASS_LABEL).map(([v, label]) => (
                      <option key={v} value={v}>
                        {t(label)}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <ModelBoundsFields t={t} />
                <Label>
                  {t('Expiry, including timezone')}
                  <Input
                    name="expiresAt"
                    required
                    maxLength={40}
                    placeholder="YYYY-MM-DDTHH:mm:ssZ"
                  />
                  <small>
                    {t(
                      'A date and time with its time zone, such as 2027-01-31T17:00:00+01:00, or with Z on the end for UTC. No expiry is chosen for you.',
                    )}
                  </small>
                </Label>
                <div>
                  <SubmitButton>{t('Approve workload')}</SubmitButton>
                </div>
              </form>
            )}
            {qualifications.nextCursor && (
              <p className="link-line">
                <Link
                  href={`?qualification_after=${qualifications.nextCursor}#approve-workload-heading`}
                >
                  {t('More capability choices')}
                </Link>
              </p>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
