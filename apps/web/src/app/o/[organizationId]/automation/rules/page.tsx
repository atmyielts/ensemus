import { listProjects } from '@ensemus/application';
import { getRule, listRuleMembers, listRules } from '@ensemus/application/automation-rules';
import Link from 'next/link';
import { RuleDrafter } from '@/components/automation/rule-drafter';
import { NewRuleForm } from '@/components/automation/rule-form';
import { ClientWords } from '@/components/client-words';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { ACTION_WORDS, ruleSummary, TRIGGER_WORDS } from '@/lib/rule-words';
import { phrases } from '@/lib/text';
import { WORK_STATUS_LABEL } from '@/lib/work-view';
import { removeRuleAction, setRuleActiveAction } from '@/server/automation-rule-actions';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Rules');

const NOT_DONE: Readonly<Record<string, string>> = phrases({
  NOT_ALLOWED: 'not done, because its person may not do that to this work',
  STALE: 'not done, because the work changed at the same moment',
  PERSON_LEFT: 'not done, because its person left',
  REPLACED: 'not done, because the rule was changed while it was acting, so part of it may be done',
});

const STOPPED: Readonly<Record<string, string>> = phrases({
  NOT_STARTED: 'Paused until someone turns it on.',
  PERSON_LEFT: 'Paused because the person who saved it left.',
  RESTORED:
    'Paused because Ensemus was restored from a backup. Turn it on again if you still want it.',
  RULE_UNREADABLE: 'Paused because it can no longer be read. Remove it and make it again.',
});

export default async function RulesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const rules = await orNotFound(listRules(database, context));
  const [people, projects] = await Promise.all([
    listRuleMembers(database, context),
    listProjects(database, context),
  ]);
  const nameOf = (id: string) => people.find((one) => one.membershipId === id)?.name;
  // The service sums a rule up in English. In another language it is said again from the rule itself.
  const summaries = new Map(
    t.language === 'en'
      ? []
      : await Promise.all(
          rules.map(async (rule) => {
            const saved = rule.canCopy
              ? await getRule(database, context, rule.id).catch(() => null)
              : null;
            return [
              rule.id,
              saved
                ? ruleSummary(saved.definition, nameOf, t)
                : rule.canCopy
                  ? rule.summary
                  : t('This rule can no longer be read.'),
            ] as const;
          }),
        ),
  );
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation`}>{t('Automation')}</BackLink>
      <PageHead
        title={t('Rules')}
        description={t(
          'A rule acts on work by itself, as the person who saved it and with what they may do at the time.',
        )}
      />
      <ErrorNotice code={query.error} t={t} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          {t('Saved.')}
        </p>
      )}
      {query.notice === 'waiting' && (
        <p className="notice good" role="status">
          {t('Saved, and paused. Read it below, then press “Turn on”.')}
        </p>
      )}
      {query.notice === 'started' && (
        <p className="notice good" role="status">
          {t('Saved. The rule starts with the next check, within a minute.')}
        </p>
      )}
      {query.notice === 'changed' && (
        <p className="notice good" role="status">
          {t(
            'Saved. The new rule took the old one’s place, and starts with the next check, within a minute.',
          )}
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          {t('Removed.')}
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="new-rule-heading">
          <h2 id="new-rule-heading">{t('New rule')}</h2>
          <ClientWords t={t} areas={['rule-form', 'rule-draft']}>
            <NewRuleForm
              organizationId={organizationId}
              members={people.map(({ membershipId, name }) => ({ membershipId, name }))}
              projects={projects.map(({ id, name }) => ({ id, name }))}
              triggers={TRIGGER_WORDS.map(({ value, label }) => ({ value, label: t(label) }))}
              does={ACTION_WORDS.map(({ value, label }) => ({ value, label: t(label) }))}
              statuses={Object.entries(WORK_STATUS_LABEL).map(([value, label]) => ({
                value,
                label: t(label),
              }))}
            />
            <details>
              <summary>{t('Or write it as a sentence')}</summary>
              <RuleDrafter organizationId={organizationId} />
            </details>
          </ClientWords>
        </section>
        <section className="card fields" aria-labelledby="rules-heading">
          <h2 id="rules-heading">{t('Your company’s rules')}</h2>
          {rules.length === 0 && <p className="muted">{t('No rules yet.')}</p>}
          {rules.map((rule) => (
            <div key={rule.id} className="form-section fields">
              <h3>{rule.name}</h3>
              <p>{summaries.get(rule.id) ?? rule.summary}</p>
              <p className="muted">
                {rule.status === 'active' ? t('On.') : t(STOPPED[rule.stopCode ?? ''] ?? 'Paused.')}{' '}
                {t.parts('Saved {time}.', { time: formatDateTime(rule.createdAt, t.language) })}
                {rule.hasHook && ` ${t('Has its own web address.')}`}
              </p>
              {rule.recent.length > 0 && (
                <ul>
                  {rule.recent.map((firing, i) => (
                    <li key={i}>
                      {formatDateTime(firing.firedAt, t.language)}:{' '}
                      {firing.outcome === 'done'
                        ? t('done')
                        : firing.outcome === 'claimed'
                          ? t('in progress')
                          : t(
                              NOT_DONE[firing.resultCode ?? ''] ??
                                'not done, because it was refused',
                            )}
                    </li>
                  ))}
                </ul>
              )}
              <form action={setRuleActiveAction.bind(null, organizationId)}>
                <input type="hidden" name="id" value={rule.id} />
                <input type="hidden" name="version" value={rule.version} />
                <input
                  type="hidden"
                  name="active"
                  value={rule.status === 'active' ? 'no' : 'yes'}
                />
                <SubmitButton className="secondary" working={t('Saving')}>
                  {rule.status === 'active' ? t('Pause') : t('Turn on')}
                </SubmitButton>
              </form>
              {rule.canCopy && (
                <p>
                  <Link
                    href={`/o/${organizationId}/automation/rules/${rule.id}`}
                    aria-label={t('Copy and change {name}', { name: rule.name })}
                  >
                    {t('Copy and change')}
                  </Link>
                </p>
              )}
              <ConfirmForm
                action={removeRuleAction.bind(null, organizationId)}
                fields={<input type="hidden" name="id" value={rule.id} />}
                summary={t('Remove')}
                summaryLabel={t('Remove {name}', { name: rule.name })}
                consequence={t(
                  'The rule stops, and what it did is no longer listed. Work it already changed stays as it is.',
                )}
                confirmLabel={t('Remove it')}
              />
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
