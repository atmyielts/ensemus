import { getApproval } from '@ensemus/application';
import {
  getTwoPersonTools,
  listMyAllowances,
  listMyRecentApprovals,
  listStepsToCosign,
} from '@ensemus/application/approval-policies';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import {
  allowSimilarAction,
  cosignAction,
  endAllowanceAction,
  setTwoPersonToolsAction,
} from '@/server/approval-policy-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Approval rules | Ensemus' };

const preview = (value: unknown) => {
  const text = JSON.stringify(value, null, 2);
  return text.length > 2000 ? `${text.slice(0, 2000)}\n…` : text;
};

export default async function ApprovalRulesPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const tools = await orNotFound(getTwoPersonTools(database, context));
  const toCosign = await listStepsToCosign(database, context);
  const shown = await Promise.all(
    toCosign.slice(0, 20).map(async (step) => ({
      step,
      detail: await getApproval(database, context, step.approvalId).catch(() => null),
    })),
  );
  const recent = await listMyRecentApprovals(database, context);
  const allowances = await listMyAllowances(database, context);
  const admin = context.role === 'owner' || context.role === 'admin';
  const base = `/o/${organizationId}`;
  return (
    <>
      <BackLink href={`${base}/automation`}>Automation</BackLink>
      <PageHead
        title="Approval rules"
        description="A step still needs its own approver. Your company can also ask a second person to agree first, and an approver can approve steps like one they just approved, for a day."
      />
      <ErrorNotice code={query.error} />
      {query.notice === 'saved' && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      <div className="stack">
        <section className="card fields" aria-labelledby="cosign-heading">
          <h2 id="cosign-heading">Steps waiting for a second person</h2>
          {shown.length === 0 && <p className="muted">Nothing for you to co-sign.</p>}
          {shown.map(({ step, detail }) => (
            <div key={step.approvalId} className="form-section fields">
              <p>
                <Link href={`${base}/work/${step.workUnitId}`}>{step.workTitle}</Link>:{' '}
                {step.toolName}, until {formatDateTime(step.expiresAt)}.
              </p>
              {detail && <pre className="muted">{preview(detail.approval.action)}</pre>}
              {step.cosignedByMe ? (
                <p className="muted">You agreed to this.</p>
              ) : (
                detail && (
                  <form action={cosignAction.bind(null, organizationId)}>
                    <input type="hidden" name="approvalId" value={step.approvalId} />
                    <input type="hidden" name="shownHash" value={detail.approval.actionHash} />
                    <SubmitButton working="Agreeing">Agree to exactly this</SubmitButton>
                  </form>
                )
              )}
            </div>
          ))}
        </section>
        <section className="card fields" aria-labelledby="similar-heading">
          <h2 id="similar-heading">Approve similar steps for a day</h2>
          <p className="muted">
            For a step you approved: approve up to 20 more of the same kind, through the same
            connection, on public or internal work, for the next day. Steps that need a second
            person are never approved this way.
          </p>
          {recent.length === 0 && <p className="muted">You have not approved anything today.</p>}
          {recent.map((approval) => (
            <form
              key={approval.id}
              action={allowSimilarAction.bind(null, organizationId)}
              className="form-section"
            >
              <input type="hidden" name="approvalId" value={approval.id} />
              <p>
                {approval.workTitle}: {approval.toolName}.
              </p>
              <SubmitButton className="secondary" working="Saving">
                Approve similar for a day
              </SubmitButton>
            </form>
          ))}
          {allowances.length > 0 && (
            <ul>
              {allowances.map((allowance) => (
                <li key={allowance.id}>
                  {allowance.toolName}: {allowance.uses} of {allowance.maxUses} used,{' '}
                  {allowance.endedAt ? 'ended.' : <>until {formatDateTime(allowance.expiresAt)}.</>}
                  {!allowance.endedAt && (
                    <form action={endAllowanceAction.bind(null, organizationId)}>
                      <input type="hidden" name="id" value={allowance.id} />
                      <SubmitButton className="secondary" working="Ending">
                        End now
                      </SubmitButton>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        {admin && (
          <section className="card fields" aria-labelledby="two-person-heading">
            <h2 id="two-person-heading">Steps that need a second person</h2>
            <form action={setTwoPersonToolsAction.bind(null, organizationId)} className="fields">
              <Label className="choice">
                <input
                  type="checkbox"
                  name="outside"
                  value="yes"
                  defaultChecked={tools.includes('outside')}
                />
                Everything sent or changed outside Ensemus
              </Label>
              <Label htmlFor="two-person-tools">Also these steps, by name</Label>
              <input
                id="two-person-tools"
                name="tools"
                defaultValue={tools.filter((t) => t !== 'outside').join(', ')}
                placeholder="email.send"
              />
              <div>
                <SubmitButton working="Saving">Save</SubmitButton>
              </div>
            </form>
          </section>
        )}
      </div>
    </>
  );
}
