// Someone's page: who they are here, what they answer for and what is waiting on them, each part limited
// to what the person looking may see for themselves. And who they report to, which is only a name on it.
import {
  approvals,
  clients,
  memberships,
  teamMemberships,
  teams,
  users,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { and, asc, eq, gt, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  countWork,
  idOr404,
  namePerson,
  openWork,
  pagePerson,
  parseInput,
  recordChange,
  workLines,
} from './client-pages';
import { AppError, pgCode } from './errors';
import { idSchema } from './ids';
import { assertInteractivePrivilege, withPrivilegeTx } from './product/privileged';
import { visibleTo } from './work';

const SHOWN = 20;

/**
 * The same rule as `listTeams`: people who manage teams see who is on each, and anyone else sees that only
 * for a team they are on themselves. So someone's page names the teams the two of you share.
 */
async function teamsOf(tx: Tx, context: TenantContext, membershipId: string, seesAll: boolean) {
  const all = seesAll || membershipId === context.membershipId;
  return tx
    .select({ id: teams.id, name: teams.name })
    .from(teamMemberships)
    .innerJoin(teams, eq(teams.id, teamMemberships.teamId))
    .where(
      and(
        eq(teamMemberships.membershipId, membershipId),
        all
          ? undefined
          : sql`exists (select 1 from org.team_memberships mine where mine.team_id = ${teamMemberships.teamId}
              and mine.membership_id = ${context.membershipId}::uuid)`,
      ),
    )
    .orderBy(asc(teams.name), asc(teams.id));
}

export async function getPersonPage(
  database: AppDatabase,
  context: TenantContext,
  membershipId: string,
) {
  const id = idOr404(membershipId);
  return withTenantTx(database, context, async (tx) => {
    const viewer = await pagePerson(tx, context);
    const [row] = await tx
      .select({
        membershipId: memberships.id,
        role: memberships.role,
        status: memberships.status,
        name: users.name,
        email: users.email,
        managerMembershipId: memberships.managerMembershipId,
      })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(memberships.id, id));
    if (!row) throw new AppError('NOT_FOUND');
    const { email, managerMembershipId, ...member } = row;
    const isMe = id === context.membershipId;
    const seesAllTeams = can(viewer.role, 'team.manage');
    const owned = eq(workUnits.ownerMembershipId, id);
    const reports = await tx
      .select({ membershipId: memberships.id, name: users.name })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(and(eq(memberships.managerMembershipId, id), eq(memberships.status, 'active')))
      .orderBy(asc(users.name), asc(memberships.id));
    const decisions = await tx
      .select({
        id: approvals.id,
        workUnitId: approvals.workUnitId,
        workTitle: workUnits.title,
        expiresAt: approvals.expiresAt,
      })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(
        and(
          eq(approvals.approverMembershipId, id),
          eq(approvals.status, 'pending'),
          gt(approvals.expiresAt, sql`now()`),
          visibleTo(context),
        ),
      )
      .orderBy(asc(approvals.expiresAt), asc(approvals.id))
      .limit(SHOWN);
    return {
      ...member,
      isMe,
      email: isMe || can(viewer.role, 'member.view_email') ? email : null,
      manager: await namePerson(tx, managerMembershipId),
      reports,
      /** Only an owner can change who an owner reports to, as with every other change to one. */
      canSetManager:
        can(viewer.role, 'member.manage') && (row.role !== 'owner' || viewer.role === 'owner'),
      teams: await teamsOf(tx, context, id, seesAllTeams),
      seesAllTeams: seesAllTeams || isMe,
      // A client this viewer cannot see is not in the result at all, so nothing here hints at one.
      clients: await tx
        .select({ id: clients.id, displayName: clients.displayName })
        .from(clients)
        .where(and(eq(clients.ownerMembershipId, id), isNull(clients.archivedAt)))
        .orderBy(asc(clients.displayName), asc(clients.id))
        .limit(SHOWN),
      openWork: (await countWork(tx, context, owned)).open,
      work: await workLines(tx, context, and(owned, openWork)),
      decisions,
      // Work with nothing to check rests on its owner's word, so at Checking it is waiting on them.
      toConfirm: await workLines(
        tx,
        context,
        and(
          owned,
          eq(workUnits.status, 'verifying'),
          sql`${workUnits.completionCriteria} = '[]'::jsonb`,
        ),
      ),
    };
  });
}
export type PersonPage = Awaited<ReturnType<typeof getPersonPage>>;

const managerInput = z.strictObject({
  membershipId: idSchema,
  managerMembershipId: idSchema.nullable(),
  /** Who the form showed. If someone else changed it since, this is not the change that was meant. */
  expectedManagerId: idSchema.nullable(),
});

/**
 * Sets who someone reports to, or clears it. The database refuses a loop, and asks again whether this
 * person may manage members, under the one lock every membership change takes.
 */
export async function setMemberManager(
  database: AppDatabase,
  context: TenantContext,
  raw: {
    membershipId: string;
    managerMembershipId: string | null;
    expectedManagerId: string | null;
  },
): Promise<void> {
  idOr404(raw.membershipId);
  const input = parseInput(managerInput, raw);
  if (!can(context.role, 'member.manage')) throw new AppError('FORBIDDEN');
  try {
    await withPrivilegeTx(database, context, async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${`member_changes:${context.organizationId}`}, 0))`,
      );
      await assertInteractivePrivilege(tx, context, 'member.manage');
      const [target] = await tx
        .select()
        .from(memberships)
        .where(eq(memberships.id, input.membershipId))
        .for('no key update');
      if (!target) throw new AppError('NOT_FOUND');
      if (target.role === 'owner' && context.role !== 'owner') throw new AppError('FORBIDDEN');
      if (target.managerMembershipId === input.managerMembershipId) return;
      if (target.managerMembershipId !== input.expectedManagerId)
        throw new AppError('VERSION_CONFLICT');
      if (input.managerMembershipId === target.id) throw new AppError('MANAGER_CYCLE');
      if (input.managerMembershipId) {
        const manager = await namePerson(tx, input.managerMembershipId);
        if (!manager) throw new AppError('NOT_FOUND', 'FOREIGN_REFERENCE');
        if (manager.status !== 'active') throw new AppError('INVALID_INPUT');
      }
      await tx
        .update(memberships)
        .set({ managerMembershipId: input.managerMembershipId })
        .where(eq(memberships.id, target.id));
      await recordChange(
        tx,
        context,
        input.managerMembershipId ? 'member.manager_changed' : 'member.manager_cleared',
        `membership:${target.id}`,
      );
    });
  } catch (error) {
    if (pgCode(error) === 'EN811') throw new AppError('MANAGER_CYCLE');
    throw error;
  }
}
