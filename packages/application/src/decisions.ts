// Everything waiting on one person, in one list, and what became of what they decided or asked for. It only
// reads: each kind keeps its own page, its own rules and its own service, and the decision is made there.
import {
  approvalDecisions,
  approvals,
  breakGlassRequests,
  knowledgeFacts,
  memberships,
  modelOperationQualifications,
  modelProfiles,
  modelWorkloadApprovals,
  users,
  withTenantTx,
  workUnits,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import {
  packCapabilityReviews,
  packInstallations,
  publishReviews,
} from '@ensemus/database/product';
import { can } from '@ensemus/domain/policy';
import { canProduct } from '@ensemus/domain/product-policy';
import { PACK_CATALOG } from '@ensemus/packs';
import {
  and,
  asc,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { AppError } from './errors';
import { visibleTo } from './work';

export const DECISION_KINDS = [
  'work_approval',
  'publish_review',
  'pack_permissions',
  'company_fact',
  'model_use',
  'support_access',
] as const;
export type DecisionKind = (typeof DECISION_KINDS)[number];

/** Each kind is cut here, far past what one person can have waiting, and the list says when it was. */
const PER_KIND = 100;
const DECIDED_SIZE = 50;

/**
 * A model that passed its test is offered for approval for this long, then left alone. There is no way to
 * turn one down, so without an end it would wait on every administrator for ever.
 */
const MODEL_USE_OFFERED_DAYS = 30;

type DecisionFacts = {
  kind: DecisionKind;
  id: string;
  /** What it is about, in words its reader may see. Null when there is nothing better than its kind. */
  title: string | null;
  /** The tool for an approval, the sort of draft for a review, the use of a model, or the minutes asked. */
  subject: string | null;
};

export type WaitingDecision = DecisionFacts & {
  askedByMembershipId: string | null;
  askedByName: string | null;
  waitingSince: Date;
  decideBy: Date | null;
};

export type DecidedItem = DecisionFacts & {
  outcome: string;
  decidedByMembershipId: string | null;
  decidedByName: string | null;
  decidedAt: Date;
  reason: string | null;
};

type Waiting = Omit<WaitingDecision, 'askedByName'>;
type Decided = Omit<DecidedItem, 'decidedByName'>;

function assertPerson(context: TenantContext) {
  if (context.actorType !== 'user') throw new AppError('FORBIDDEN');
}

const packName = (key: string) => PACK_CATALOG.find((pack) => pack.key === key)?.name ?? key;
const claimWords = (claim: unknown) => (typeof claim === 'string' ? claim : null);
const approvesModels = (role: string) => can(role, 'model.activate') && can(role, 'budget.manage');

/** The one rule for what is waiting, shared by the list and its count so the two can never disagree. */
const waiting = {
  approvals: (context: TenantContext) =>
    and(
      eq(approvals.approverMembershipId, context.membershipId),
      eq(approvals.status, 'pending'),
      gt(approvals.expiresAt, sql`now()`),
      // Being named as an approver grants no access, and access can have been lost since.
      visibleTo(context),
    ),
  publishReviews: (context: TenantContext) =>
    and(
      eq(publishReviews.status, 'pending'),
      or(
        eq(publishReviews.reviewerMembershipId, context.membershipId),
        // With nobody named, anyone who may review can, except the person who asked when it is elevated.
        and(
          isNull(publishReviews.reviewerMembershipId),
          or(
            ne(publishReviews.riskLevel, 'elevated'),
            ne(publishReviews.requestedByMembershipId, context.membershipId),
          ),
        ),
      ),
    ),
  packs: () =>
    and(
      eq(packInstallations.status, 'reviewing'),
      sql`exists (select 1 from packs.capability_reviews asked
        where asked.organization_id = ${packInstallations.organizationId}
          and asked.installation_id = ${packInstallations.id} and asked.decision = 'pending')`,
    ),
  // The table itself shows only facts whose subject and every source this person can read.
  facts: (context: TenantContext) =>
    and(
      inArray(knowledgeFacts.trustState, ['proposed', 'disputed']),
      or(
        isNull(knowledgeFacts.proposedByMembershipId),
        ne(knowledgeFacts.proposedByMembershipId, context.membershipId),
      ),
    ),
  modelUses: () =>
    and(
      eq(modelOperationQualifications.state, 'passed'),
      eq(modelOperationQualifications.profileVersion, modelProfiles.version),
      eq(modelProfiles.status, 'active'),
      sql`${modelOperationQualifications.qualifiedAt} > now() - make_interval(days => ${MODEL_USE_OFFERED_DAYS}::int)`,
      // Someone has already decided about this model for this use, whichever test they relied on.
      sql`not exists (select 1 from ai.model_workload_profiles used
        join ai.model_operation_qualifications tested
          on tested.organization_id = used.organization_id and tested.id = used.qualification_id
        where used.organization_id = ${modelOperationQualifications.organizationId}
          and tested.profile_id = ${modelOperationQualifications.profileId}
          and tested.purpose = ${modelOperationQualifications.purpose})`,
      // One row for each model and use: its newest test.
      sql`not exists (select 1 from ai.model_operation_qualifications newer
        where newer.organization_id = ${modelOperationQualifications.organizationId}
          and newer.profile_id = ${modelOperationQualifications.profileId}
          and newer.profile_version = ${modelOperationQualifications.profileVersion}
          and newer.purpose = ${modelOperationQualifications.purpose} and newer.state = 'passed'
          and (newer.qualified_at, newer.id)
            > (${modelOperationQualifications.qualifiedAt}, ${modelOperationQualifications.id}))`,
    ),
  supportAccess: () =>
    and(
      eq(breakGlassRequests.state, 'requested'),
      isNull(breakGlassRequests.customerAuthorizerMembershipId),
    ),
};

const profileOfTest = and(
  eq(modelProfiles.organizationId, modelOperationQualifications.organizationId),
  eq(modelProfiles.id, modelOperationQualifications.profileId),
);

async function namesOf(tx: Tx, ids: readonly (string | null)[]) {
  const wanted = [...new Set(ids.filter((id): id is string => id !== null))];
  if (wanted.length === 0) return new Map<string, string>();
  const rows = await tx
    .select({ id: memberships.id, name: users.name })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(inArray(memberships.id, wanted));
  return new Map(rows.map((row) => [row.id, row.name]));
}

/** What is waiting on this person: what has a deadline first, soonest first, then what has waited longest. */
export function listWaitingOnMe(
  database: AppDatabase,
  context: TenantContext,
): Promise<{ items: WaitingDecision[]; isCut: boolean }> {
  assertPerson(context);
  const { role } = context;
  return withTenantTx(database, context, async (tx) => {
    const found: Waiting[] = [];
    const work = await tx
      .select({ approval: approvals, title: workUnits.title })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(waiting.approvals(context))
      .orderBy(asc(approvals.expiresAt))
      .limit(PER_KIND);
    for (const { approval, title } of work)
      found.push({
        kind: 'work_approval',
        id: approval.id,
        title,
        subject: approval.toolName,
        askedByMembershipId: approval.requestedByMembershipId,
        waitingSince: approval.createdAt,
        decideBy: approval.expiresAt,
      });
    if (canProduct(role, 'studio.review')) {
      const rows = await tx
        .select()
        .from(publishReviews)
        .where(waiting.publishReviews(context))
        .orderBy(asc(publishReviews.createdAt))
        .limit(PER_KIND);
      for (const row of rows)
        found.push({
          kind: 'publish_review',
          id: row.id,
          title: row.subjectName,
          subject: row.subjectKind,
          askedByMembershipId: row.requestedByMembershipId,
          waitingSince: row.createdAt,
          decideBy: null,
        });
    }
    if (canProduct(role, 'pack.manage')) {
      const rows = await tx
        .select()
        .from(packInstallations)
        .where(waiting.packs())
        .orderBy(asc(packInstallations.createdAt))
        .limit(PER_KIND);
      for (const row of rows)
        found.push({
          kind: 'pack_permissions',
          id: row.id,
          title: packName(row.packKey),
          subject: row.packVersion,
          askedByMembershipId: row.requestedByMembershipId,
          waitingSince: row.createdAt,
          decideBy: null,
        });
    }
    if (can(role, 'knowledge.review_fact')) {
      const rows = await tx
        .select()
        .from(knowledgeFacts)
        .where(waiting.facts(context))
        .orderBy(asc(knowledgeFacts.updatedAt))
        .limit(PER_KIND);
      for (const row of rows)
        found.push({
          kind: 'company_fact',
          id: row.id,
          title: claimWords(row.claim),
          subject: row.trustState,
          askedByMembershipId: row.origin === 'model' ? null : row.proposedByMembershipId,
          waitingSince: row.updatedAt,
          decideBy: null,
        });
    }
    if (approvesModels(role)) {
      const rows = await tx
        .select({ tested: modelOperationQualifications, alias: modelProfiles.alias })
        .from(modelOperationQualifications)
        .innerJoin(modelProfiles, profileOfTest)
        .where(waiting.modelUses())
        .orderBy(asc(modelOperationQualifications.qualifiedAt))
        .limit(PER_KIND);
      for (const { tested, alias } of rows)
        found.push({
          kind: 'model_use',
          id: tested.id,
          title: alias,
          subject: tested.purpose,
          askedByMembershipId: tested.requestedByMembershipId,
          waitingSince: tested.qualifiedAt ?? tested.createdAt,
          decideBy: null,
        });
    }
    if (can(role, 'break_glass.authorize')) {
      const rows = await tx
        .select()
        .from(breakGlassRequests)
        .where(waiting.supportAccess())
        .orderBy(asc(breakGlassRequests.createdAt))
        .limit(PER_KIND);
      for (const row of rows)
        found.push({
          kind: 'support_access',
          id: row.id,
          title: null,
          subject: String(row.requestedMinutes),
          askedByMembershipId: null,
          waitingSince: row.createdAt,
          decideBy: null,
        });
    }
    const names = await namesOf(
      tx,
      found.map((item) => item.askedByMembershipId),
    );
    const deadline = (item: Waiting) => item.decideBy?.getTime() ?? Number.MAX_SAFE_INTEGER;
    found.sort(
      (a, b) => deadline(a) - deadline(b) || a.waitingSince.getTime() - b.waitingSince.getTime(),
    );
    return {
      items: found.map((item) => ({
        ...item,
        askedByName: names.get(item.askedByMembershipId ?? '') ?? null,
      })),
      isCut: DECISION_KINDS.some(
        (kind) => found.filter((item) => item.kind === kind).length === PER_KIND,
      ),
    };
  });
}

/** The same rule as a count, in one round trip, because every page shows it. */
export async function countWaitingInTx(tx: Tx, context: TenantContext): Promise<number> {
  assertPerson(context);
  const { role } = context;
  const count = { n: sql<number>`count(*)` };
  const parts: SQL[] = [
    sql`${tx
      .select(count)
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .where(waiting.approvals(context))}`,
  ];
  if (canProduct(role, 'studio.review'))
    parts.push(
      sql`${tx.select(count).from(publishReviews).where(waiting.publishReviews(context))}`,
    );
  if (canProduct(role, 'pack.manage'))
    parts.push(sql`${tx.select(count).from(packInstallations).where(waiting.packs())}`);
  if (can(role, 'knowledge.review_fact'))
    parts.push(sql`${tx.select(count).from(knowledgeFacts).where(waiting.facts(context))}`);
  if (approvesModels(role))
    parts.push(
      sql`${tx
        .select(count)
        .from(modelOperationQualifications)
        .innerJoin(modelProfiles, profileOfTest)
        .where(waiting.modelUses())}`,
    );
  if (can(role, 'break_glass.authorize'))
    parts.push(sql`${tx.select(count).from(breakGlassRequests).where(waiting.supportAccess())}`);
  const result = await tx.execute<{ n: number }>(
    sql`select (${sql.join(parts, sql` + `)})::int as n`,
  );
  return result.rows[0]?.n ?? 0;
}

export const countWaitingOnMe = (database: AppDatabase, context: TenantContext) =>
  withTenantTx(database, context, (tx) => countWaitingInTx(tx, context));

/**
 * What this person decided, and what became of what they asked for, newest first. Their own history is not
 * an access grant: work they can no longer read, and anything their role no longer reaches, is left out.
 */
export function listDecided(
  database: AppDatabase,
  context: TenantContext,
): Promise<{ items: DecidedItem[]; isCut: boolean }> {
  assertPerson(context);
  const { role, membershipId: me } = context;
  return withTenantTx(database, context, async (tx) => {
    const found: Decided[] = [];
    const work = await tx
      .select({
        approval: approvals,
        title: workUnits.title,
        decidedBy: approvalDecisions.actorMembershipId,
        reason: approvalDecisions.reason,
      })
      .from(approvals)
      .innerJoin(workUnits, eq(workUnits.id, approvals.workUnitId))
      .leftJoin(approvalDecisions, eq(approvalDecisions.approvalId, approvals.id))
      .where(
        and(
          ne(approvals.status, 'pending'),
          isNotNull(approvals.decidedAt),
          or(eq(approvals.approverMembershipId, me), eq(approvals.requestedByMembershipId, me)),
          visibleTo(context),
        ),
      )
      .orderBy(desc(approvals.decidedAt))
      .limit(DECIDED_SIZE);
    for (const { approval, title, decidedBy, reason } of work)
      found.push({
        kind: 'work_approval',
        id: approval.id,
        title,
        subject: approval.toolName,
        outcome: approval.status === 'cancelled' ? 'closed' : approval.status,
        decidedByMembershipId: decidedBy,
        decidedAt: approval.decidedAt!,
        reason,
      });
    if (canProduct(role, 'studio.author')) {
      const rows = await tx
        .select()
        .from(publishReviews)
        .where(
          and(
            ne(publishReviews.status, 'pending'),
            or(
              eq(publishReviews.decidedByMembershipId, me),
              eq(publishReviews.requestedByMembershipId, me),
            ),
          ),
        )
        .orderBy(desc(publishReviews.updatedAt))
        .limit(DECIDED_SIZE);
      for (const row of rows)
        found.push({
          kind: 'publish_review',
          id: row.id,
          title: row.subjectName,
          subject: row.subjectKind,
          outcome: row.status === 'cancelled' ? 'closed' : row.status,
          decidedByMembershipId: row.decidedByMembershipId,
          decidedAt: row.decidedAt ?? row.updatedAt,
          reason: row.decisionReason,
        });
    }
    if (canProduct(role, 'pack.manage')) found.push(...(await decidedPacks(tx, me)));
    const facts = await tx
      .select()
      .from(knowledgeFacts)
      .where(
        and(
          isNotNull(knowledgeFacts.reviewedAt),
          or(
            eq(knowledgeFacts.reviewedByMembershipId, me),
            eq(knowledgeFacts.proposedByMembershipId, me),
          ),
        ),
      )
      .orderBy(desc(knowledgeFacts.reviewedAt))
      .limit(DECIDED_SIZE);
    for (const row of facts)
      found.push({
        kind: 'company_fact',
        id: row.id,
        title: claimWords(row.claim),
        subject: row.trustState,
        outcome: row.trustState,
        decidedByMembershipId: row.reviewedByMembershipId,
        decidedAt: row.reviewedAt!,
        reason: row.reviewReason,
      });
    if (approvesModels(role)) {
      const rows = await tx
        .select()
        .from(modelWorkloadApprovals)
        .where(
          or(
            eq(modelWorkloadApprovals.approvedByMembershipId, me),
            sql`exists (select 1 from ai.model_workload_profiles used
              join ai.model_operation_qualifications tested
                on tested.organization_id = used.organization_id and tested.id = used.qualification_id
              where used.organization_id = ${modelWorkloadApprovals.organizationId}
                and used.approval_id = ${modelWorkloadApprovals.id}
                and tested.requested_by_membership_id = ${me}::uuid)`,
          ),
        )
        .orderBy(desc(modelWorkloadApprovals.createdAt))
        .limit(DECIDED_SIZE);
      const now = new Date();
      for (const row of rows)
        found.push({
          kind: 'model_use',
          id: row.id,
          title: null,
          subject: row.kind,
          outcome: row.revokedAt ? 'revoked' : row.expiresAt <= now ? 'expired' : 'approved',
          decidedByMembershipId: row.approvedByMembershipId,
          decidedAt: row.createdAt,
          reason: null,
        });
    }
    if (can(role, 'break_glass.authorize')) {
      const rows = await tx
        .select()
        .from(breakGlassRequests)
        .where(
          or(
            eq(breakGlassRequests.customerAuthorizerMembershipId, me),
            eq(breakGlassRequests.closedBy, me),
          ),
        )
        .orderBy(desc(breakGlassRequests.createdAt))
        .limit(DECIDED_SIZE);
      for (const row of rows)
        found.push({
          kind: 'support_access',
          id: row.id,
          title: null,
          subject: String(row.requestedMinutes),
          // Still `requested` after this person agreed: the other side has not signed yet.
          outcome: ['denied', 'revoked', 'expired'].includes(row.state) ? row.state : 'approved',
          decidedByMembershipId: row.closedBy === me ? me : row.customerAuthorizerMembershipId,
          decidedAt: row.closedAt ?? row.customerAuthorizedAt ?? row.createdAt,
          reason: null,
        });
    }
    found.sort((a, b) => b.decidedAt.getTime() - a.decidedAt.getTime());
    const shown = found.slice(0, DECIDED_SIZE);
    const names = await namesOf(
      tx,
      shown.map((item) => item.decidedByMembershipId),
    );
    return {
      items: shown.map((item) => ({
        ...item,
        decidedByName: names.get(item.decidedByMembershipId ?? '') ?? null,
      })),
      isCut: found.length >= DECIDED_SIZE,
    };
  });
}

/** One row for a pack, once nothing it asked for is open: how much was allowed, and who settled it. */
async function decidedPacks(tx: Tx, me: string): Promise<Decided[]> {
  const installations = await tx
    .select()
    .from(packInstallations)
    .where(
      or(
        eq(packInstallations.requestedByMembershipId, me),
        sql`exists (select 1 from packs.capability_reviews settled
          where settled.organization_id = ${packInstallations.organizationId}
            and settled.installation_id = ${packInstallations.id}
            and settled.decided_by_membership_id = ${me}::uuid)`,
      ),
    )
    .orderBy(desc(packInstallations.updatedAt))
    .limit(DECIDED_SIZE);
  if (installations.length === 0) return [];
  const reviews = await tx
    .select()
    .from(packCapabilityReviews)
    .where(
      inArray(
        packCapabilityReviews.installationId,
        installations.map((row) => row.id),
      ),
    );
  return installations.flatMap((row): Decided[] => {
    const asked = reviews.filter((review) => review.installationId === row.id);
    const settled = asked
      .flatMap(({ decidedAt, ...review }) => (decidedAt ? [{ ...review, decidedAt }] : []))
      .sort((a, b) => b.decidedAt.getTime() - a.decidedAt.getTime());
    const last = settled[0];
    if (!last || settled.length < asked.length) return [];
    const accepted = asked.filter((review) => review.decision === 'accepted').length;
    return [
      {
        kind: 'pack_permissions',
        id: row.id,
        title: packName(row.packKey),
        subject: row.packVersion,
        outcome:
          accepted === asked.length ? 'approved' : accepted === 0 ? 'denied' : 'partly_approved',
        decidedByMembershipId: last.decidedByMembershipId,
        decidedAt: last.decidedAt,
        reason: null,
      },
    ];
  });
}
