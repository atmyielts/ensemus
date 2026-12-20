import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { auditCsv, auditManifest, auditRange, csvCell } from './audit-pack';

const row = {
  id: 'a1',
  occurredAt: new Date('2026-12-18T10:00:00Z'),
  actorType: 'user',
  actorId: 'm1',
  action: 'work.created',
  targetRef: 'work_unit:w1',
  decision: 'allow',
  safeReason: null,
  correlationId: null,
  apiKeyId: null,
};

describe('the audit pack', () => {
  it('writes rows in a fixed order, quoting what needs it', () => {
    const csv = auditCsv([row, { ...row, id: 'a2', safeReason: 'has, comma' }]);
    expect(csv.split('\r\n')[0]).toBe(
      'id,occurred_at,actor_type,actor_id,action,target_ref,decision,safe_reason,correlation_id,api_key_id',
    );
    expect(csv).toContain('a1,2026-12-18T10:00:00.000Z,user,m1,work.created,work_unit:w1,allow,,,');
    expect(csv).toContain('"has, comma"');
  });

  it('names the API key that did it', () => {
    expect(auditCsv([{ ...row, apiKeyId: 'k1' }]).split('\r\n')[1]).toBe(
      'a1,2026-12-18T10:00:00.000Z,user,m1,work.created,work_unit:w1,allow,,,k1',
    );
  });

  it('never lets a cell run as a spreadsheet formula', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('-1')).toBe("'-1");
  });

  it('names the exact bytes it covers', () => {
    const csv = auditCsv([row]);
    const manifest = auditManifest({
      organizationId: 'o1',
      from: new Date('2026-12-01T00:00:00Z'),
      to: new Date('2026-12-19T00:00:00Z'),
      csv,
      rows: 1,
      generatedAt: new Date('2026-12-18T12:00:00Z'),
      generatedBy: 'm1',
    });
    expect(manifest.csv_sha256).toBe(createHash('sha256').update(csv).digest('hex'));
    expect(manifest.format).toBe('ensemus.audit-pack/1');
  });

  it('takes a range of whole days, up to a year', () => {
    expect(auditRange('2026-12-01', '2026-12-18')).toEqual({
      from: new Date('2026-12-01T00:00:00Z'),
      to: new Date('2026-12-19T00:00:00Z'),
    });
    expect(auditRange('2026-12-18', '2026-12-01')).toBeNull();
    expect(auditRange('2024-01-01', '2026-01-01')).toBeNull();
    expect(auditRange('yesterday', '2026-12-01')).toBeNull();
  });
});
