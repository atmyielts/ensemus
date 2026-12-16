// A team's page, its name, and deleting it. A team mirrored from a Google or Microsoft group belongs to
// that group: 0561 refuses any change to it here, and this says so before anyone tries (ADR-038 D4).
import { createHash } from 'node:crypto';
import {
  directoryGroups,
  externalResourceAcl,
  knowledgeFacts,
  knowledgeSourceGrants,
  memberships,
  teamMemberships,
  teams,
  users,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import {
  idOr404,
  impactSchema,
  pageName,
  pagePerson,
  parseInput,
  recordChange,
} from './client-pages';
import { AppError, pgCode } from './errors';
import { idSchema } from './ids';
import { assertInteractivePrivilege, withPrivilegeTx } from './product/privileged';

export type TeamDeletion = {
  /** People on it, who stay in the workspace. */
  members: number;
  /** Teams inside it, which move up to where it was. */
  teamsInside: { id: string; name: string }[];
  /** Documents shared with it. People who could read one only through this team no longer can. */
  sharedDocuments: number;
  /** Facts recorded about it, which have nothing left to be about. */
  facts: number;
  /** Stands for exactly this, so a delete that would now do more is refused. */
  impact: string;
};

async function readTeam(tx: Tx, id: string, lock = false) {
  const query = tx.select().from(teams).where(eq(teams.id, id));
  const [row] = await (lock ? query.for('update') : query);
  if (!row) throw new AppError('NOT_FOUND');
  return row;
}

const insideTeam = (tx: Tx, id: string) =>
  tx
    .select({ id: teams.id, name: teams.name })
    .from(teams)
    .where(eq(teams.parentId, id))
    .orderBy(asc(teams.name), asc(teams.id));

/** What deleting it does, counted the same way for the page that asks and the change that acts. */
async function deletionOf(tx: Tx, id: string): Promise<TeamDeletion> {
  const members = await tx
    .select({ id: teamMemberships.membershipId })
    .from(teamMemberships)
    .where(eq(teamMemberships.teamId, id))
    .orderBy(asc(teamMemberships.membershipId));
  const teamsInside = await insideTeam(tx, id);
  const shared = await tx
    .select({ id: knowledgeSourceGrants.id })
    .from(knowledgeSourceGrants)
    .where(eq(knowledgeSourceGrants.teamId, id))
    .orderBy(asc(knowledgeSourceGrants.id));
  const facts = await tx
    .select({ id: knowledgeFacts.id })
    .from(knowledgeFacts)
    .where(eq(knowledgeFacts.subjectRef, `team:${id}`));
  return {
    members: members.length,
    teamsInside,
    sharedDocuments: shared.length,
    facts: facts.length,
    impact: createHash('sha256')
      .update(JSON.stringify([id, members, teamsInside.map((team) => team.id), shared]))
      .digest('hex'),
  };
}

const isMirrored = async (tx: Tx, id: string) =>
  (
    await tx
      .select({ id: directoryGroups.teamId })
      .from(directoryGroups)
      .where(eq(directoryGroups.teamId, id))
      .limit(1)
  ).length > 0;

/**
 * Everyone sees which teams there are and how they nest. Who is on one is shown to people who manage teams
 * and to those on it, as in `listTeams`. What deleting it does is for someone who could.
 */
export async function getTeamPage(database: AppDatabase, context: TenantContext, teamId: string) {
  const id = idOr404(teamId);
  return withTenantTx(database, context, async (tx) => {
    const viewer = await pagePerson(tx, context);
    const team = await readTeam(tx, id);
    const canManage = can(viewer.role, 'team.manage');
    const mirrored = await isMirrored(tx, id);
    const onTeam = await tx
      .select({ membershipId: memberships.id, name: users.name, status: memberships.status })
      .from(teamMemberships)
      .innerJoin(memberships, eq(memberships.id, teamMemberships.membershipId))
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(teamMemberships.teamId, id))
      .orderBy(asc(users.name), asc(memberships.id));
    const shown =
      canManage || onTeam.some((member) => member.membershipId === context.membershipId);
    const parent = team.parentId ? await readTeam(tx, team.parentId) : null;
    return {
      id: team.id,
      name: team.name,
      parent: parent ? { id: parent.id, name: parent.name } : null,
      teamsInside: await insideTeam(tx, id),
      members: shown ? onTeam : [],
      memberCount: onTeam.length,
      membersHidden: !shown && onTeam.length > 0,
      /** It mirrors a group somewhere else, so it changes only there. */
      mirrored,
      canManage: canManage && !mirrored,
      deletion: canManage && !mirrored ? await deletionOf(tx, id) : null,
    };
  });
}
export type TeamPage = Awaited<ReturnType<typeof getTeamPage>>;

/** What the database refused, in words: the directory's own team, or someone who cannot manage teams. */
function teamRefused(error: unknown) {
  const code = pgCode(error);
  if (code === 'EN123') return new AppError('DIRECTORY_TEAM_READ_ONLY');
  if (code === '42501') return new AppError('FORBIDDEN');
  return error;
}

/** `expectedName` is the name the form showed, so two people renaming it do not overwrite each other. */
export async function renameTeam(
  database: AppDatabase,
  context: TenantContext,
  raw: { teamId: string; name: string; expectedName: string },
): Promise<void> {
  idOr404(raw.teamId);
  const input = parseInput(
    z.strictObject({ teamId: idSchema, name: pageName, expectedName: z.string().max(500) }),
    raw,
  );
  if (!can(context.role, 'team.manage')) throw new AppError('FORBIDDEN');
  try {
    await withPrivilegeTx(database, context, async (tx) => {
      await assertInteractivePrivilege(tx, context, 'member.manage');
      const team = await readTeam(tx, input.teamId, true);
      if (await isMirrored(tx, team.id)) throw new AppError('DIRECTORY_TEAM_READ_ONLY');
      if (team.name === input.name) return;
      if (team.name !== input.expectedName) throw new AppError('VERSION_CONFLICT');
      await tx.update(teams).set({ name: input.name }).where(eq(teams.id, team.id));
      await recordChange(tx, context, 'team.renamed', `team:${team.id}`);
    });
  } catch (error) {
    throw teamRefused(error);
  }
}

/**
 * Deletes a team. The people on it stay, the teams inside it move up to where it was, and anything shared
 * with it stops being shared with it. Needs the `impact` the page showed, so nothing more than that goes.
 */
export async function deleteTeam(
  database: AppDatabase,
  context: TenantContext,
  raw: { teamId: string; impact: string },
): Promise<void> {
  idOr404(raw.teamId);
  const input = parseInput(
    z.strictObject({ teamId: idSchema, impact: impactSchema.unwrap() }),
    raw,
  );
  if (!can(context.role, 'team.manage')) throw new AppError('FORBIDDEN');
  try {
    await withPrivilegeTx(database, context, async (tx) => {
      await assertInteractivePrivilege(tx, context, 'member.manage');
      // The lock stops anyone joining it or sharing with it, since both refer to this row.
      const team = await readTeam(tx, input.teamId, true);
      if (await isMirrored(tx, team.id)) throw new AppError('DIRECTORY_TEAM_READ_ONLY');
      if ((await deletionOf(tx, team.id)).impact !== input.impact)
        throw new AppError('VERSION_CONFLICT');
      await tx.update(teams).set({ parentId: team.parentId }).where(eq(teams.parentId, team.id));
      // As this person, and not left to the foreign keys, so each guard asks whether they may.
      await tx.delete(knowledgeSourceGrants).where(eq(knowledgeSourceGrants.teamId, team.id));
      await tx.delete(externalResourceAcl).where(eq(externalResourceAcl.teamId, team.id));
      await tx.delete(teamMemberships).where(eq(teamMemberships.teamId, team.id));
      const gone = await tx.delete(teams).where(eq(teams.id, team.id)).returning({ id: teams.id });
      if (gone.length !== 1) throw new AppError('NOT_FOUND');
      await recordChange(tx, context, 'team.deleted', `team:${team.id}`);
    });
  } catch (error) {
    throw teamRefused(error);
  }
}
