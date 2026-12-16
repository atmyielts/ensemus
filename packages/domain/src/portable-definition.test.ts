import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { canonicalJson } from './approval';
import { assertPortableDefinitionIntegrity } from './portable-definition';
import {
  FEDERATION_PORTABILITY_INVENTORY,
  FEDERATION_PORTABILITY_VERSION,
  SKILL_METADATA_PORTABILITY_INVENTORY,
  SKILL_METADATA_PORTABILITY_VERSION,
  DEPLOYMENT_ONLY_TABLES,
  MARKETPLACE_HISTORY_PORTABILITY_INVENTORY,
  matchesPortabilityInventory,
  portableRecordByteLimit,
  PORTABILITY_INVENTORY,
  PORTABILITY_INVENTORY_V2,
  PORTABILITY_INVENTORY_VERSION,
  PORTABILITY_INVENTORY_V2_VERSION,
  LEGACY_PORTABILITY_INVENTORY_VERSION,
} from './portability';

const hash = (value: unknown) => createHash('sha256').update(canonicalJson(value)).digest('hex');
const fields = [
  { key: 'note', label: 'Note', kind: 'text', required: true, indexed: false, maxLength: 100 },
];
const shape = { fields, relations: [] };
const object = () => ({
  kind: 'custom_object_record',
  type_slug: 'customer_note',
  ...shape,
  schema_sha256: hash(shape),
  classification: 'internal',
  type_classification: 'internal',
  attributes: { note: 'A generated example' },
});
const process = (steps: unknown[]) => {
  const spec = { schemaVersion: 1, classification: 'internal', steps };
  return { kind: 'process_spec', classification: 'internal', spec, spec_sha256: hash(spec) };
};
const step = (key: string, after: string[] = []) => ({
  key,
  after,
  kind: 'work_item',
  label: 'A generated example',
  labelCode: null,
});
describe('deterministic portable definition integrity (not model quality)', () => {
  it('validates the exact pinned custom schema and attributes', () =>
    expect(() => assertPortableDefinitionIntegrity(object())).not.toThrow());
  it('refuses a changed schema with the original hash', () =>
    expect(() =>
      assertPortableDefinitionIntegrity({
        ...object(),
        fields: [{ ...fields[0], required: false }],
      }),
    ).toThrow('RECORD_REFUSED'));
  it('refuses an attribute absent from the pinned schema', () =>
    expect(() =>
      assertPortableDefinitionIntegrity({
        ...object(),
        attributes: { note: 'valid', secret: 'not in schema' },
      }),
    ).toThrow('RECORD_REFUSED'));
  it('refuses missing required values', () =>
    expect(() => assertPortableDefinitionIntegrity({ ...object(), attributes: {} })).toThrow(
      'RECORD_REFUSED',
    ));
  it('refuses lowering a record below its current type floor', () =>
    expect(() =>
      assertPortableDefinitionIntegrity({ ...object(), type_classification: 'confidential' }),
    ).toThrow('RECORD_REFUSED'));
  it('refuses restricted values in a standard projection', () =>
    expect(() =>
      assertPortableDefinitionIntegrity({ ...object(), classification: 'restricted' }),
    ).toThrow('RECORD_REFUSED'));
  it('checks a valid compiled acyclic graph and its exact hash', () =>
    expect(() =>
      assertPortableDefinitionIntegrity(process([step('first'), step('second', ['first'])])),
    ).not.toThrow());
  it('refuses a changed compiled spec even when its graph is valid', () =>
    expect(() =>
      assertPortableDefinitionIntegrity({
        ...process([step('first')]),
        spec_sha256: '0'.repeat(64),
      }),
    ).toThrow('RECORD_REFUSED'));
  it('refuses a cycle even if an attacker recomputes the hash', () =>
    expect(() =>
      assertPortableDefinitionIntegrity(
        process([step('first', ['second']), step('second', ['first'])]),
      ),
    ).toThrow('RECORD_REFUSED'));
  it('refuses missing predecessors and duplicate step keys', () => {
    for (const steps of [[step('first', ['absent'])], [step('first'), step('first')]])
      expect(() => assertPortableDefinitionIntegrity(process(steps))).toThrow('RECORD_REFUSED');
  });
  it('refuses mismatched draft ownership', () =>
    expect(() =>
      assertPortableDefinitionIntegrity({
        kind: 'studio_agent_draft',
        owner_membership_id: 'one',
        answers: { ownerMembershipId: 'another' },
      }),
    ).toThrow('RECORD_REFUSED'));
  it('preserves old byte limits while declaring the new bound explicitly', () => {
    for (const profile of [
      undefined,
      LEGACY_PORTABILITY_INVENTORY_VERSION,
      PORTABILITY_INVENTORY_V2_VERSION,
    ])
      expect(portableRecordByteLimit(profile)).toBe(1048576);
    expect(portableRecordByteLimit(PORTABILITY_INVENTORY_VERSION)).toBe(4194304);
    expect(() => portableRecordByteLimit('future')).toThrow();
  });
});

/** The joined export and import refuse any catalog table the inventory does not name
 * (assertJoinedPortabilitySchema). This reads the migrations so a new table without a reviewed
 * inventory line fails here, before it refuses every export and import against a real database. */
function allMigrations(): string {
  const dir = fileURLToPath(new URL('../../database/migrations/', import.meta.url));
  return readdirSync(dir)
    .filter((entry) => entry.endsWith('.sql'))
    .map((entry) => readFileSync(join(dir, entry), 'utf8'))
    .join('\n');
}
function migratedTables(): Set<string> {
  const dir = fileURLToPath(new URL('../../database/migrations/', import.meta.url));
  const tables = new Set<string>();
  const name = String.raw`"?([a-z_][a-z0-9_]*)"?\."?([a-z_][a-z0-9_]*)"?`;
  for (const file of readdirSync(dir)
    .filter((entry) => entry.endsWith('.sql'))
    .sort()) {
    const text = readFileSync(join(dir, file), 'utf8').replace(/--[^\n]*/g, '');
    for (const match of text.matchAll(
      new RegExp(
        String.raw`\bCREATE\s+(?:UNLOGGED\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?${name}`,
        'gi',
      ),
    ))
      tables.add(`${match[1]}.${match[2]}`.toLowerCase());
    for (const match of text.matchAll(
      new RegExp(String.raw`\bDROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?${name}`, 'gi'),
    ))
      tables.delete(`${match[1]}.${match[2]}`.toLowerCase());
  }
  return tables;
}

describe('the joined inventory names every migrated table', () => {
  it('pins the federation exclusions without changing a legacy inventory', () => {
    expect(
      matchesPortabilityInventory(FEDERATION_PORTABILITY_INVENTORY, FEDERATION_PORTABILITY_VERSION),
    ).toBe(true);
    expect(matchesPortabilityInventory(PORTABILITY_INVENTORY, FEDERATION_PORTABILITY_VERSION)).toBe(
      false,
    );
    expect(
      matchesPortabilityInventory(FEDERATION_PORTABILITY_INVENTORY, PORTABILITY_INVENTORY_VERSION),
    ).toBe(false);
    const inbound = FEDERATION_PORTABILITY_INVENTORY.find(
      (entry) => entry.table === 'federation.inbound_items',
    );
    expect(inbound?.disposition).toBe('private_excluded');
    expect(portableRecordByteLimit(FEDERATION_PORTABILITY_VERSION)).toBe(
      portableRecordByteLimit(PORTABILITY_INVENTORY_VERSION),
    );
  });
  it('admits catalog records only in a separate frozen profile', () => {
    expect(
      matchesPortabilityInventory(
        SKILL_METADATA_PORTABILITY_INVENTORY,
        SKILL_METADATA_PORTABILITY_VERSION,
      ),
    ).toBe(true);
    expect(
      matchesPortabilityInventory(
        SKILL_METADATA_PORTABILITY_INVENTORY,
        FEDERATION_PORTABILITY_VERSION,
      ),
    ).toBe(false);
  });
  const named = new Set(MARKETPLACE_HISTORY_PORTABILITY_INVENTORY.map((entry) => entry.table));
  it('has a reviewed line for each table a migration creates, and none for a table that is gone', () => {
    const tables = migratedTables();
    expect(tables.size).toBeGreaterThan(200);
    const deployment: readonly string[] = DEPLOYMENT_ONLY_TABLES;
    expect([...tables].filter((table) => !named.has(table) && !deployment.includes(table))).toEqual(
      [],
    );
    expect([...named].filter((table) => !tables.has(table))).toEqual([]);
  });
  it('leaves out only a table about the installation, with no organization of its own', () => {
    for (const table of DEPLOYMENT_ONLY_TABLES) {
      expect(named.has(table as never), table).toBe(false);
      const created = allMigrations().split(`CREATE TABLE ${table} (`)[1]?.split('\n);')[0];
      expect(created, table).toBeDefined();
      expect(created, table).not.toMatch(/\borganization_id\b/);
    }
  });
  it.each([
    ['lifecycle.upload_writes', 'history'],
    ['lifecycle.erasure_tombstone_grants', 'history'],
    // 0543 restore-debt requalification proofs.
    ['lifecycle.object_restore_requalifications', 'history'],
    ['lifecycle.raw_restore_requalifications', 'knowledge'],
    // 0545 archive restore-debt proofs and raw organization marker re-admissions.
    ['lifecycle.archive_restore_requalifications', 'history'],
    ['lifecycle.raw_org_restore_requalifications', 'knowledge'],
    // 0548_deleg: the deployment's delegation capability ledger (ADR-028 open question 12).
    ['ai.delegation_birth_capabilities', 'agents'],
    // 0550 active-source restore-debt re-proofs.
    ['lifecycle.raw_active_source_requalifications', 'knowledge'],
    // 0551 closure observations of an active source with a missing or changed object.
    ['lifecycle.raw_active_source_closure_observations', 'knowledge'],
  ])('keeps %s as native proof that no archive carries or restores', (table, section) => {
    const entries = PORTABILITY_INVENTORY.filter((entry) => entry.table === table);
    expect(entries).toEqual([{ table, section, disposition: 'operational_excluded', version: 1 }]);
    expect(PORTABILITY_INVENTORY_V2.some((entry) => entry.table === table)).toBe(false);
    expect(matchesPortabilityInventory(PORTABILITY_INVENTORY)).toBe(true);
    expect(
      matchesPortabilityInventory(PORTABILITY_INVENTORY.filter((entry) => entry.table !== table)),
    ).toBe(false);
    expect(
      matchesPortabilityInventory(
        PORTABILITY_INVENTORY.map((entry) =>
          entry.table === table ? { ...entry, disposition: 'records' } : entry,
        ),
      ),
    ).toBe(false);
  });
});
