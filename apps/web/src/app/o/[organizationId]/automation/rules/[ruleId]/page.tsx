import { listProjects } from '@ensemus/application';
import { getRule, listRuleMembers } from '@ensemus/application/automation-rules';
import { RuleForm } from '@/components/automation/rule-form';
import { ClientWords } from '@/components/client-words';
import { BackLink, PageHead } from '@/components/ui';
import { ACTION_WORDS, ruleDraftOf, TRIGGER_WORDS } from '@/lib/rule-words';
import { WORK_STATUS_LABEL } from '@/lib/work-view';
import { getText, titled } from '@/server/language';
import { orNotFound, requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Change a rule');

export default async function ChangeRulePage({
  params,
}: {
  params: Promise<{ organizationId: string; ruleId: string }>;
}) {
  const t = await getText();
  const { organizationId, ruleId } = await params;
  const { context, database } = await requireTenant(organizationId);
  const rule = await orNotFound(getRule(database, context, ruleId));
  const [members, projects] = await Promise.all([
    listRuleMembers(database, context),
    listProjects(database, context),
  ]);
  const byAddress = rule.definition.trigger.kind === 'webhook';
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation/rules`}>{t('Rules')}</BackLink>
      <PageHead
        title={t('Copy and change')}
        description={t(
          'Change what you need in “{name}” and save. The new rule starts and the old one is removed in the same step. From then on it acts as you.',
          { name: rule.name },
        )}
      />
      <p className="notice">
        {t(
          'The new rule keeps the list of what the old one did, and does not act again on work for the same due date or event. Set off by something else, it starts afresh.',
        )}
        {byAddress && ` ${t('Its web address stays the same while a web address sets it off.')}`}
      </p>
      <ClientWords t={t} areas={['rule-form']}>
        <RuleForm
          organizationId={organizationId}
          rule={{ id: rule.id, version: rule.version }}
          draft={ruleDraftOf(rule.name, rule.definition)}
          members={members.map(({ membershipId, name }) => ({ membershipId, name }))}
          projects={projects.map(({ id, name }) => ({ id, name }))}
          triggers={TRIGGER_WORDS.map(({ value, label }) => ({ value, label: t(label) }))}
          does={ACTION_WORDS.map(({ value, label }) => ({ value, label: t(label) }))}
          statuses={Object.entries(WORK_STATUS_LABEL).map(([value, label]) => ({
            value,
            label: t(label),
          }))}
        />
      </ClientWords>
    </>
  );
}
