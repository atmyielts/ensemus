import { listRules } from '@ensemus/application/automation-rules';
import Link from 'next/link';
import { RuleDrafter } from '@/components/automation/rule-drafter';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { removeRuleAction, setRuleActiveAction } from '@/server/automation-rule-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Rules | Ensemus' };

const NOT_DONE: Readonly<Record<string, string>> = {
  NOT_ALLOWED: 'its person may not do that to this work',
  STALE: 'the work changed at the same moment',
  PERSON_LEFT: 'its person left',
  REPLACED: 'the rule was changed while it was acting, so part of it may be done',
};

const STOPPED: Readonly<Record<string, string>> = {
  NOT_STARTED: 'Paused until someone turns it on. It came with a ready-made assistant.',
  PERSON_LEFT: 'Paused because the person who saved it left.',
  RESTORED:
    'Paused because Ensemus was restored from a backup. Turn it on again if you still want it.',
  RULE_UNREADABLE: 'Paused because it can no longer be read. Remove it and make it again.',
};

export default async function RulesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const rules = await orNotFound(listRules(database, context));
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation`}>Automation</BackLink>
      <PageHead
        title="Rules"
        description="A rule acts on work by itself: when work is overdue, due soon, changes status or owner, or when an email or a call to its web address arrives. It acts as the person who saved it, with what they may do at the time."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      {query.notice === 'changed' && (
        <p className="notice good" role="status">
          Saved. The new rule took the old one’s place, and starts with the next check, within a
          minute.
        </p>
      )}
      {query.notice === 'removed' && (
        <p className="notice good" role="status">
          Removed.
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="new-rule-heading">
          <h2 id="new-rule-heading">New rule</h2>
          <RuleDrafter organizationId={organizationId} />
        </section>
        <section className="card fields" aria-labelledby="rules-heading">
          <h2 id="rules-heading">Your company’s rules</h2>
          {rules.length === 0 && <p className="muted">No rules yet.</p>}
          {rules.map((rule) => (
            <div key={rule.id} className="form-section fields">
              <h3>{rule.name}</h3>
              <p>{rule.summary}</p>
              <p className="muted">
                {rule.status === 'active' ? 'On.' : (STOPPED[rule.stopCode ?? ''] ?? 'Paused.')}{' '}
                Saved {formatDateTime(rule.createdAt)}.{rule.hasHook && ' Has its own web address.'}
              </p>
              {rule.recent.length > 0 && (
                <ul>
                  {rule.recent.map((firing, i) => (
                    <li key={i}>
                      {formatDateTime(firing.firedAt)}:{' '}
                      {firing.outcome === 'done'
                        ? 'done'
                        : firing.outcome === 'claimed'
                          ? 'in progress'
                          : `not done, because ${NOT_DONE[firing.resultCode ?? ''] ?? 'it was refused'}`}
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
                <SubmitButton className="secondary" working="Saving">
                  {rule.status === 'active' ? 'Pause' : 'Turn on'}
                </SubmitButton>
              </form>
              {rule.canCopy && (
                <p>
                  <Link
                    href={`/o/${organizationId}/automation/rules/${rule.id}`}
                    aria-label={`Copy and change ${rule.name}`}
                  >
                    Copy and change
                  </Link>
                </p>
              )}
              <ConfirmForm
                action={removeRuleAction.bind(null, organizationId)}
                fields={<input type="hidden" name="id" value={rule.id} />}
                summary="Remove"
                summaryLabel={`Remove ${rule.name}`}
                consequence="The rule stops, and what it did is no longer listed. Work it already changed stays as it is."
                confirmLabel="Remove it"
              />
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
