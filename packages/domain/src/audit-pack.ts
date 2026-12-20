// The audit export pack (ADR-067). Pure: how a range of audit rows becomes a file someone can hand to an
// auditor and check later. Rows are written as CSV in a fixed column order, and the pack's manifest names
// the range, the count and the SHA-256 of the exact CSV bytes, so any change to the file shows.
import { createHash } from 'node:crypto';

export const AUDIT_PACK_FORMAT = 'ensemus.audit-pack/1';
/** One pack holds at most this many rows. A wider range is refused, never cut short. */
export const AUDIT_PACK_MAX_ROWS = 50_000;
export const AUDIT_PACK_MAX_DAYS = 366;

export type AuditRow = {
  id: string;
  occurredAt: Date;
  actorType: string;
  actorId: string | null;
  action: string;
  targetRef: string;
  decision: string;
  safeReason: string | null;
  correlationId: string | null;
  apiKeyId: string | null;
};

export const AUDIT_COLUMNS = [
  'id',
  'occurred_at',
  'actor_type',
  'actor_id',
  'action',
  'target_ref',
  'decision',
  'safe_reason',
  'correlation_id',
  'api_key_id',
] as const;

/** RFC 4180 quoting, and a leading quote mark for anything a spreadsheet would run as a formula. */
export function csvCell(value: string | null): string {
  if (value === null) return '';
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function auditCsv(rows: readonly AuditRow[]): string {
  const lines = [AUDIT_COLUMNS.join(',')];
  for (const row of rows)
    lines.push(
      [
        row.id,
        row.occurredAt.toISOString(),
        row.actorType,
        row.actorId,
        row.action,
        row.targetRef,
        row.decision,
        row.safeReason,
        row.correlationId,
        row.apiKeyId,
      ]
        .map(csvCell)
        .join(','),
    );
  return `${lines.join('\r\n')}\r\n`;
}

export type AuditPackManifest = {
  format: typeof AUDIT_PACK_FORMAT;
  organization_id: string;
  from: string;
  to: string;
  rows: number;
  csv_sha256: string;
  generated_at: string;
  generated_by_membership_id: string;
};

export function auditManifest(input: {
  organizationId: string;
  from: Date;
  to: Date;
  csv: string;
  rows: number;
  generatedAt: Date;
  generatedBy: string;
}): AuditPackManifest {
  return {
    format: AUDIT_PACK_FORMAT,
    organization_id: input.organizationId,
    from: input.from.toISOString(),
    to: input.to.toISOString(),
    rows: input.rows,
    csv_sha256: createHash('sha256').update(input.csv, 'utf8').digest('hex'),
    generated_at: input.generatedAt.toISOString(),
    generated_by_membership_id: input.generatedBy,
  };
}

/** A range a pack may cover: a real start before a real end, at most a year. */
export function auditRange(from: string, to: string): { from: Date; to: Date } | null {
  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return null;
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const endExclusive = new Date(end.getTime() + 86_400_000);
  const days = (endExclusive.getTime() - start.getTime()) / 86_400_000;
  return days >= 1 && days <= AUDIT_PACK_MAX_DAYS ? { from: start, to: endExclusive } : null;
}
