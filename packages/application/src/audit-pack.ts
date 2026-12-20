// The audit export pack (ADR-067). An owner or admin downloads a range of the company's audit log as one
// file: the rows as CSV and a manifest naming the range, the count and the CSV's SHA-256. Making a pack is
// itself recorded in the audit log.
import {
  appendAudit,
  auditEvents,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import {
  AUDIT_PACK_MAX_ROWS,
  auditCsv,
  auditManifest,
  auditRange,
  type AuditPackManifest,
} from '@ensemus/domain/audit-pack';
import { and, asc, gte, lt } from 'drizzle-orm';
import { AppError } from './errors';

export type AuditPack = { manifest: AuditPackManifest; csv: string };

export async function buildAuditPack(
  database: AppDatabase,
  context: TenantContext,
  input: { from: string; to: string },
  now = new Date(),
): Promise<AuditPack> {
  if (context.actorType !== 'user' || (context.role !== 'owner' && context.role !== 'admin'))
    throw new AppError('FORBIDDEN');
  const range = auditRange(input.from, input.to);
  if (!range) throw new AppError('INVALID_INPUT');
  return withTenantTx(database, context, async (tx) => {
    const rows = await tx
      .select({
        id: auditEvents.id,
        occurredAt: auditEvents.occurredAt,
        actorType: auditEvents.actorType,
        actorId: auditEvents.actorId,
        action: auditEvents.action,
        targetRef: auditEvents.targetRef,
        decision: auditEvents.decision,
        safeReason: auditEvents.safeReason,
        correlationId: auditEvents.correlationId,
        apiKeyId: auditEvents.apiKeyId,
      })
      .from(auditEvents)
      .where(and(gte(auditEvents.occurredAt, range.from), lt(auditEvents.occurredAt, range.to)))
      .orderBy(asc(auditEvents.occurredAt), asc(auditEvents.id))
      .limit(AUDIT_PACK_MAX_ROWS + 1);
    if (rows.length > AUDIT_PACK_MAX_ROWS) throw new AppError('AUDIT_RANGE_TOO_BIG');
    const csv = auditCsv(rows);
    const manifest = auditManifest({
      organizationId: context.organizationId,
      from: range.from,
      to: range.to,
      csv,
      rows: rows.length,
      generatedAt: now,
      generatedBy: context.membershipId,
    });
    await appendAudit(tx, {
      organizationId: context.organizationId,
      actorType: 'user',
      actorId: context.membershipId,
      action: 'audit.exported',
      targetRef: `organization:${context.organizationId}`,
      decision: 'allow',
    });
    return { manifest, csv };
  });
}
