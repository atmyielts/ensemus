import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { loadSaasConfig } from '@ensemus/config';
import {
  getStopDiagnostics,
  getUsageSummary,
  listBudgetableVersions,
  listBudgets,
  type DenialKind,
} from '@ensemus/application/ai-budget';
import { formatMicrosUsd, getEntitlementsView } from '@ensemus/commercial';
import { can } from '@ensemus/domain/policy';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { creditText } from '@/lib/credits';
import { sharingReason } from '@/lib/reason-words';
import { monthText, numberText } from '@/lib/moment-words';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { setBudgetAction } from './actions';

export const generateMetadata = titled('Budgets and usage');

const MODE_WORDS = phrases({
  cloud: 'Ensemus Cloud',
  byom: 'Ensemus Cloud, with your own AI model',
  sovereign: 'Ensemus on your own servers',
} as const);

const FEATURE_WORDS: Record<string, string> = phrases({
  'agent.run': 'Running assistants',
  'model.call': 'Calling a model',
});

const DENIAL_WORDS: Record<DenialKind, string> = phrases({
  entitlement: 'Not included for this organization. This is about the account, not your rules.',
  budget: 'Stopped by a spending limit, or by an AI model with no prices set.',
  policy: 'Stopped by your organization’s own policy. The account would have allowed it.',
});

const isPeriod = (value: string | undefined): value is string =>
  value !== undefined && /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(value);

export default async function BudgetsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; period?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { error, period: asked } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  // Someone who may not see usage sees the same page as someone asking for one that does not exist.
  if (!can(context.role, 'usage.view')) notFound();
  const canManage = can(context.role, 'budget.manage');
  const period = isPeriod(asked) ? asked : new Date().toISOString().slice(0, 7);

  const [summary, rows, entitlements, stops, versions] = await Promise.all([
    getUsageSummary(database, context, { period }),
    listBudgets(database, context, { period }),
    getEntitlementsView(database, context, { billingEnabled: loadSaasConfig().billingEnabled }),
    getStopDiagnostics(database, context, { period }),
    canManage ? listBudgetableVersions(database, context) : Promise.resolve([]),
  ]);
  const spentLabel = summary.is_estimate ? t('Estimated spend') : t('Spend');
  const english = t.language === 'en';
  const month = english ? period : monthText(new Date(`${period}-01T00:00:00Z`), t.language);
  /** A figure written the English way, as the chosen language writes it. */
  const figure = (written: string) =>
    english ? written : written.replaceAll(',', '\u00a0').replace('.', ',');
  const money = (micros: number) =>
    english
      ? formatMicrosUsd(micros)
      : `${figure(formatMicrosUsd(micros).replace('$', ''))}\u00a0$`;

  return (
    <>
      <PageHead
        title={t('Budgets and usage')}
        description={t(
          'What assistants may spend each month, and what they have spent. Until a budget is set for a month, no assistant can run in it.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <form className="inline-form filter" method="get">
        <Label>
          {t('Month')}
          <Input
            type="month"
            name="period"
            defaultValue={period}
            pattern="[0-9]{4}-[0-9]{2}"
            required
          />
        </Label>
        <SubmitButton className="secondary">{t('Show month')}</SubmitButton>
      </form>
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="usage-heading">
            <h2 id="usage-heading">{t('Usage in {period}', { period: month })}</h2>
            <dl>
              <dt>{spentLabel}</dt>
              <dd>{money(summary.spent_micros)}</dd>
              <dt>{t('Held for work in progress')}</dt>
              <dd>{money(summary.reserved_micros)}</dd>
              <dt>{t('Company limit')}</dt>
              <dd>
                {summary.limit_micros === null
                  ? t('Not set', undefined, 'budget')
                  : money(summary.limit_micros)}
              </dd>
              <dt>{t('Tokens sent and received')}</dt>
              <dd>
                {t('{input} and {output}', {
                  input: numberText(summary.input_tokens, t.language),
                  output: numberText(summary.output_tokens, t.language),
                })}
              </dd>
            </dl>
            {summary.is_estimate && (
              <p className="gap-above">
                <small className="muted">
                  {t(
                    'These are estimates from your rate cards, and a lost answer counts at the most it could have cost, so they can run higher than the real bill.',
                  )}
                  {summary.billable
                    ? ''
                    : ` ${t('Ensemus does not bill for this usage: the company behind your AI model does.')}`}
                </small>
              </p>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="budgets-heading">
            <h2 id="budgets-heading">{t('Budgets for {period}', { period: month })}</h2>
            {rows.length === 0 ? (
              <Empty title={t('No budget for this month')}>
                {canManage
                  ? t('Assistants cannot run this month until it has one. Set a limit below.')
                  : t('Assistants cannot run this month until an administrator sets a limit.')}
              </Empty>
            ) : (
              <ul className="list">
                {rows.map((row) => (
                  <li key={row.id}>
                    {row.scope === 'organization'
                      ? t('The whole company')
                      : t('{name}, version {version}', {
                          name: row.agentName ?? t('Agent'),
                          version: row.agentVersionNumber ?? '?',
                        })}
                    <small>
                      {t('{spent} spent and {held} held, of {limit}', {
                        spent: money(row.spentMicros),
                        held: money(row.reservedMicros),
                        limit: money(row.limitMicros),
                      })}
                    </small>
                  </li>
                ))}
              </ul>
            )}
            {canManage && (
              <form className="inline-form divided" action={setBudgetAction}>
                <small className="muted">
                  {t(
                    'Set a limit for the whole company, or for one version of an assistant. Setting it again replaces the limit for this month.',
                  )}
                </small>
                <input type="hidden" name="organizationId" value={organizationId} />
                <input type="hidden" name="period" value={period} />
                <Label>
                  {t('Applies to', undefined, 'budget')}
                  <NativeSelect name="target" defaultValue="organization">
                    <option value="organization">{t('The whole company')}</option>
                    {versions.map((version) => (
                      <option key={version.id} value={version.id}>
                        {t('{name}, version {version}', {
                          name: version.name,
                          version: version.versionNumber,
                        })}
                      </option>
                    ))}
                  </NativeSelect>
                </Label>
                <Label>
                  {t('Limit in US dollars')}
                  <Input
                    name="limitUsd"
                    required
                    inputMode="decimal"
                    pattern="[0-9]{1,9}(\.[0-9]{1,6})?"
                    autoComplete="off"
                  />
                </Label>
                <SubmitButton>{t('Set budget')}</SubmitButton>
              </form>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="stops-heading">
            <h2 id="stops-heading">{t('Why assistants were stopped')}</h2>
            {stops.length === 0 ? (
              <Empty title={t('Nothing stopped')}>
                {t('No assistant was stopped by a limit or a rule this month.')}
              </Empty>
            ) : (
              <ul className="list">
                {stops.map((stop) => (
                  <li key={stop.code}>
                    {t(DENIAL_WORDS[stop.kind])}
                    <small className="muted">
                      {t(sharingReason(stop.code))}{' '}
                      {t.count(stop.count, '{count} run.', '{count} runs.')}
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="entitlements-heading">
            <h2 id="entitlements-heading">{t('What your plan includes')}</h2>
            <p>{t(MODE_WORDS[entitlements.mode])}</p>
            <dl className="gap-above">
              <dt>{t('Credits left')}</dt>
              <dd>
                {entitlements.capacity.balanceMicrocredits === undefined
                  ? t('Unavailable', undefined, 'figure')
                  : figure(creditText(BigInt(entitlements.capacity.balanceMicrocredits)))}
              </dd>
              <dt>{t('Credits included each period')}</dt>
              <dd>
                {entitlements.capacity.includedMicrocredits === undefined
                  ? t('Unavailable', undefined, 'figure')
                  : figure(creditText(BigInt(entitlements.capacity.includedMicrocredits)))}
              </dd>
              <dt>{t('Active member limit')}</dt>
              <dd>
                {entitlements.capacity.maxActiveMembers === undefined
                  ? t('Unavailable', undefined, 'figure')
                  : numberText(entitlements.capacity.maxActiveMembers, t.language)}
              </dd>
            </dl>
            <p className="muted gap-above">
              {t('An amount that cannot be read is shown as unavailable, never as zero.')}
            </p>
            {entitlements.features.length === 0 ? (
              <Empty
                title={t('Nothing included yet')}
                action={
                  <ActionLink href={`/o/${organizationId}/account/billing`} variant="secondary">
                    {t('See your plan')}
                  </ActionLink>
                }
              >
                {t('Your plan does not include assistants yet, so they cannot run.')}
              </Empty>
            ) : (
              <ul className="list">
                {entitlements.features.map((feature) => (
                  <li key={feature}>{t(FEATURE_WORDS[feature] ?? feature)}</li>
                ))}
              </ul>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
