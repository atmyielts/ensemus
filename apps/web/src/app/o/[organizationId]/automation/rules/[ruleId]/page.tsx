import { listProjects } from '@ensemus/application';
import { getRule, listRuleMembers } from '@ensemus/application/automation-rules';
import { RuleForm } from '@/components/automation/rule-form';
import { BackLink, PageHead } from '@/components/ui';
import { ruleDraftOf } from '@/lib/rule-words';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Change a rule | Ensemus' };

export default async function ChangeRulePage({
  params,
}: {
  params: Promise<{ organizationId: string; ruleId: string }>;
}) {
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
      <BackLink href={`/o/${organizationId}/automation/rules`}>Rules</BackLink>
      <PageHead
        title="Copy and change"
        description={`Change what you need in “${rule.name}” and save. The new rule starts and the old one is removed in the same step. From then on it acts as you.`}
      />
      <p className="notice">
        The new rule keeps the list of what the old one did, and does not act again on work for the
        same due date or event. Set off by something else, it starts afresh.
        {byAddress && ' Its web address stays the same while a web address sets it off.'}
      </p>
      <RuleForm
        organizationId={organizationId}
        rule={{ id: rule.id, version: rule.version }}
        draft={ruleDraftOf(rule.name, rule.definition)}
        members={members.map(({ membershipId, name }) => ({ membershipId, name }))}
        projects={projects.map(({ id, name }) => ({ id, name }))}
      />
    </>
  );
}
