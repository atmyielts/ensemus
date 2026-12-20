// What an open tab compares to know whether it has fallen behind: two counts it shows, and a stamp for
// everything else Home, Approvals, the inbox and Assistants show about this person. One short read.
import { createHash } from 'node:crypto';
import { withTenantTx, type AppDatabase, type TenantContext } from '@ensemus/database';
import { sql } from 'drizzle-orm';
import { countWaitingInTx } from './decisions';
import { countUnreadInTx } from './inbox';

export type WorkspaceFollowState = {
  /** Unopened notices in the inbox. */
  unread: number;
  /** Decisions waiting on this person. */
  waiting: number;
  /** Only ever compared. It says that something moved, and nothing about what. */
  stamp: string;
};

export function getWorkspaceFollowState(
  database: AppDatabase,
  context: TenantContext,
): Promise<WorkspaceFollowState> {
  return withTenantTx(database, context, async (tx) => {
    const unread = await countUnreadInTx(tx, context);
    const waiting = await countWaitingInTx(tx, context);
    const me = context.membershipId;
    // Their own work, notices and runs only, so nobody's tab wakes for something it would not show.
    const { rows } = await tx.execute<{ facts: string }>(sql`select concat_ws('|',
      (select max(coalesce(n.last_reminded_at, n.created_at))::text from platform.notifications n
        where n.recipient_membership_id = ${me}::uuid),
      (select concat(count(*), ':', max(w.updated_at)) from work.work_units w
        where w.owner_membership_id = ${me}::uuid or exists (select 1 from work.work_assignments a
          where a.organization_id = w.organization_id and a.work_unit_id = w.id and a.membership_id = ${me}::uuid)),
      (select concat(count(*), ':', max(r.updated_at)) from ai.agent_runs r
        where r.initiator_membership_id = ${me}::uuid)) as facts`);
    const stamp = createHash('sha256')
      .update(`${unread}|${waiting}|${rows[0]?.facts ?? ''}`)
      .digest('hex')
      .slice(0, 32);
    return { unread, waiting, stamp };
  });
}
