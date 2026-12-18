import { listDirectory, listInvitations, listWorkUnits } from '@ensemus/application';
import { getOrganization } from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { InviteForm } from '@/components/invite-form';
import { PageHead } from '@/components/ui';
import { marketingCopy } from '@/lib/marketing/copy';
import { firstDayProgress, firstDaySteps, isDemoOrganization } from '@/lib/marketing/helpers';
import { requireTenant } from '@/server/tenant';

export const metadata = { title: 'Your first day | Ensemus' };

/** Reads a count, or leaves it unknown when this person may not read that list. */
async function countOf(read: Promise<unknown[]>): Promise<number | undefined> {
  try {
    return (await read).length;
  } catch {
    return undefined;
  }
}

export default async function FirstDayPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;
  const { database, context } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const copy = marketingCopy().firstDay;
  const canInvite = can(context.role, 'member.invite');
  const [organization, members, invitations, work] = await Promise.all([
    getOrganization(database, context),
    countOf(listDirectory(database, context)),
    canInvite
      ? countOf(
          listInvitations(database, context).then((rows) =>
            rows.filter(
              (row) => !row.acceptedAt && !row.revokedAt && row.expiresAt.getTime() > Date.now(),
            ),
          ),
        )
      : Promise.resolve(undefined),
    countOf(listWorkUnits(database, context, { limit: 1 }).then((page) => page.items)),
  ]);
  const steps = firstDaySteps({
    ...(members === undefined ? {} : { members }),
    ...(invitations === undefined ? {} : { openInvitations: invitations }),
    ...(work === undefined ? {} : { work }),
  });
  const progress = firstDayProgress(steps);
  return (
    <>
      <PageHead title={copy.title} description={copy.lead} />
      {organization && isDemoOrganization(organization.name) && (
        <p className="notice" role="note">
          {copy.demoNotice}
        </p>
      )}
      <p role="status" className="muted">
        {copy.progress
          .replace('{done}', String(progress.done))
          .replace('{total}', String(progress.total))}
      </p>
      <ol className="list">
        {steps.map((step) => {
          const text = copy.steps[step.key];
          return (
            <li className="card fields" key={step.key} aria-labelledby={`first-${step.key}`}>
              <div className="row">
                <h2 id={`first-${step.key}`}>{text.title}</h2>
                <span className="badge">{copy.states[step.state]}</span>
              </div>
              <p className="muted">{text.body}</p>
              <Link href={base + step.path}>{text.link}</Link>
            </li>
          );
        })}
      </ol>
      <section className="card fields gap-above" id="invite" aria-labelledby="first-invite-form">
        <h2 id="first-invite-form">{copy.inviteTitle}</h2>
        {canInvite ? (
          <InviteForm organizationId={organizationId} />
        ) : (
          <p className="muted">{copy.inviteRefused}</p>
        )}
      </section>
    </>
  );
}
