// Telling people a decision is waiting on them, and taking the notice back once it is not. Where a decision
// names one person its own service tells them. These are for the ones anybody with the role may make.
import { memberships, notifications, type TenantContext, type Tx } from '@ensemus/database';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { canonicalId } from './ids';
import { notify } from './work';

/** Active people whose role allows something, other than those who could not decide this one. */
export async function peopleWhoCan(
  tx: Tx,
  allowed: (role: string) => boolean,
  except: readonly (string | null | undefined)[] = [],
): Promise<string[]> {
  const people = await tx
    .select({ id: memberships.id, role: memberships.role })
    .from(memberships)
    .where(eq(memberships.status, 'active'));
  const skipped = new Set(except.filter((id): id is string => Boolean(id)).map(canonicalId));
  return people
    .filter((person) => allowed(person.role) && !skipped.has(person.id))
    .map((person) => person.id);
}

/** Once one person has decided, nobody else is still being asked, in the inbox or by a later email. */
export async function settleDecisionNotices(tx: Tx, targetRef: string, kinds: readonly string[]) {
  await tx
    .update(notifications)
    .set({ readAt: sql`now()`, remindAt: null })
    .where(
      and(
        eq(notifications.targetRef, targetRef),
        inArray(notifications.kind, [...kinds]),
        isNull(notifications.readAt),
      ),
    );
}

/**
 * Asks whoever may check a company fact. A fact can say something about every source behind it and about its
 * subject, so only people who can read all of them hear that it exists, which is the rule for reading it.
 */
export async function notifyFactReviewers(
  tx: Tx,
  context: TenantContext,
  fact: { id: string; subjectRef: string; proposedByMembershipId: string | null },
  reviewers: readonly string[],
  kind: string,
) {
  if (reviewers.length === 0) return;
  const [subjectKind, subjectId] = fact.subjectRef.split(':');
  const able = await tx.execute<{ id: string }>(sql`
    select m.id from org.memberships m
    where m.id in (${sql.join(
      reviewers.map((id) => sql`${id}::uuid`),
      sql`, `,
    )})
      and not exists (
        select 1 from knowledge.fact_evidence e
        where e.organization_id = m.organization_id and e.fact_id = ${fact.id}::uuid
          and e.source_id not in (select knowledge.readable_source_ids(m.id)))
      and case when ${subjectKind}::text in ('work_unit', 'project', 'client')
            then knowledge.structured_record_readable(${subjectKind}::text, ${subjectId}::uuid, m.id)
          when ${subjectKind}::text = 'knowledge_source'
            then ${subjectId}::uuid in (select knowledge.readable_source_ids(m.id))
          else true end`);
  await notify(
    tx,
    context,
    able.rows.map((row) => row.id).filter((id) => id !== fact.proposedByMembershipId),
    kind,
    `knowledge_fact:${fact.id}`,
  );
}
