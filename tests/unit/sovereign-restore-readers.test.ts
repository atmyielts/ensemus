// The restore's reader check before it replaces any database (begin_auth_restore refuses a connected runtime
// role), and what the backup checks before it takes anything. Parsing only: no Docker, PostgreSQL or restore
// runs here.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';
vi.mock('../../infrastructure/scripts/sovereign-backup.mjs', () => ({
  compose: vi.fn(),
  composeArguments: () => [],
  repoRoot: '.',
  say: vi.fn(),
  stop: (code: string) => {
    throw new Error(code);
  },
  loadTool: vi.fn(),
  openStore: vi.fn(),
}));
import {
  DEFAULT_PROJECT,
  RESTORE_READER_ROLES,
  RESTORE_READER_SESSIONS_SQL,
  readersStillConnected,
  restoreProject,
} from '../../infrastructure/scripts/sovereign-restore.mjs';
import { restoreCommandReason } from '../../workers/workflow/src/auth-restore';
import * as sealParts from '../../workers/workflow/src/tools/seal-parts';

const sqlFiles = (folder: string) =>
  readdirSync(resolve(folder))
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .map((name) => readFileSync(join(folder, name), 'utf8'));

/** Every role the stack's own provisioning can create, but the migrator, which is the one that asks. */
const provisionedRoles = () =>
  [
    ...new Set(
      sqlFiles('infrastructure/compose/postgres').flatMap((sql) =>
        [...sql.matchAll(/CREATE ROLE (ensemus_[a-z_]+)/g)].map((match) => match[1]!),
      ),
    ),
  ]
    .filter((role) => role !== 'ensemus_migrator')
    .sort();

/** The list in the newest migration that defines the function, which is the one a migrated database has. */
function refusedByTheFunction() {
  const body = sqlFiles('packages/database/migrations')
    .flatMap((sql) => sql.split(/(?=CREATE (?:OR REPLACE )?FUNCTION )/))
    .filter((part) => /^CREATE (?:OR REPLACE )?FUNCTION identity\.begin_auth_restore\(/.test(part))
    .at(-1)!;
  const list = /usename IN\(([^)]*)\)/.exec(body)![1]!;
  return [...list.matchAll(/'([a-z_]+)'/g)].map((match) => match[1]!).sort();
}

describe('the restore refuses while a runtime role is still connected', () => {
  it('asks about every login the stack can have but the migrator, in the database it fences', () => {
    expect(provisionedRoles()).toEqual(
      expect.arrayContaining([
        'ensemus_app',
        'ensemus_worker',
        'ensemus_connector',
        'ensemus_knowledge',
        'ensemus_mailer',
        'ensemus_federation',
      ]),
    );
    expect([...RESTORE_READER_ROLES].sort()).toEqual(provisionedRoles());
    expect(RESTORE_READER_SESSIONS_SQL).toContain("datname = 'ensemus'");
    for (const role of RESTORE_READER_ROLES)
      expect(RESTORE_READER_SESSIONS_SQL).toContain(`'${role}'`);
    expect(RESTORE_READER_SESSIONS_SQL).not.toContain('ensemus_migrator');
  });

  it('asks about the same roles begin_auth_restore itself refuses', () => {
    expect(refusedByTheFunction()).toEqual([...RESTORE_READER_ROLES].sort());
  });

  it('names each connected role with its session count, and nothing when none is connected', () => {
    expect(readersStillConnected('ensemus_app|3\nensemus_auth|1\n')).toEqual([
      { role: 'ensemus_app', sessions: 3 },
      { role: 'ensemus_auth', sessions: 1 },
    ]);
    expect(readersStillConnected('')).toEqual([]);
    expect(readersStillConnected('\n\n')).toEqual([]);
  });

  it.each([
    'ensemus_migrator|1',
    'postgres|2',
    'ensemus_app|0',
    'ensemus_app|',
    'ensemus_app 3',
    'psql: error: connection refused',
  ])('refuses an answer it cannot read: %s', (output) => {
    expect(() => readersStillConnected(output)).toThrow('RESTORE_READER_CHECK_UNREADABLE');
  });
});

describe('the project a restore replaces', () => {
  it('defaults to the name compose.yaml gives the stack, not the name of its folder', () => {
    const stack = parse(readFileSync(resolve('infrastructure/compose/compose.yaml'), 'utf8')) as {
      name: string;
    };
    expect(DEFAULT_PROJECT).toBe(stack.name);
    expect(restoreProject({}, {})).toBe(stack.name);
  });

  it('is the one given, then the one in the environment', () => {
    expect(restoreProject({ project: 'drill-1' }, { COMPOSE_PROJECT_NAME: 'other' })).toBe(
      'drill-1',
    );
    expect(restoreProject({}, { COMPOSE_PROJECT_NAME: 'other' })).toBe('other');
    expect(restoreProject({}, { COMPOSE_PROJECT_NAME: '' })).toBe(DEFAULT_PROJECT);
  });
});

// The real helpers (the module is mocked above for the restore script's own imports).
const backup = await vi.importActual<
  typeof import('../../infrastructure/scripts/sovereign-backup.mjs')
>('../../infrastructure/scripts/sovereign-backup.mjs');

describe('a failed compose step says which step and why, as codes only', () => {
  it('names the compose command, past a --profile before it', () => {
    expect(backup.composeCommand(['run', '--rm', '--no-deps', 'migrate'])).toBe('run');
    expect(backup.composeCommand(['--profile', 'ops', 'run', '--rm', 'auth-restore'])).toBe('run');
    expect(backup.composeCommand(['--profile', '*', 'config', '--services'])).toBe('config');
    expect(backup.composeCommand(['exec', '-T', 'postgres', 'psql'])).toBe('exec');
    expect(backup.composeCommand([])).toBe('compose');
  });

  it("keeps a one-shot's own refusal code, the last thing it wrote", () => {
    expect(
      backup.composeFailureCode(
        ' Container ensemus-ci-stack-migrate-run-1 Creating\n Container ensemus-ci-stack-migrate-run-1 Created\nINTERACTIVE_GUARD_TARGET_INVALID\n',
      ),
    ).toBe('INTERACTIVE_GUARD_TARGET_INVALID');
    expect(backup.composeFailureCode('AUTH_RESTORE_READERS_STILL_CONNECTED')).toBe(
      'AUTH_RESTORE_READERS_STILL_CONNECTED',
    );
  });

  it.each([
    '',
    undefined,
    'service "migrate" refused to start: /home/runner/work/ensemus/.local/secrets/db_migrator_url',
    'Error response from daemon: network not found',
    'AUTH_RESTORE_COMMAND_REFUSED\npsql: error: connection to server at "postgres" failed',
    'postgres://ensemus_migrator:password@postgres/ensemus',
    'lowercase_code',
  ])('repeats nothing that is not a bare code: %#', (stderr) => {
    expect(backup.composeFailureCode(stderr)).toBeUndefined();
  });
});

describe('a backup checks the names its manifest will hold before it takes anything', () => {
  afterEach(() => vi.restoreAllMocks());
  const refusal = (tools: object, release: string, schema: string) => {
    let written = '';
    vi.spyOn(process.stderr, 'write').mockImplementation((text) => {
      written += String(text);
      return true;
    });
    vi.spyOn(process, 'exit').mockImplementation(((code: number) => {
      throw new Error(`exit ${code}`);
    }) as never);
    try {
      backup.checkBackupNames(tools, { release, 'schema-version': schema });
    } catch {
      return written.trim();
    }
    return null;
  };

  it.each([
    ['1.0.0', '0918_restore_open_sessions', null],
    ['r'.repeat(32), 's'.repeat(128), null],
    ['r'.repeat(33), '0918', 'Refused: RELEASE_NOT_1_TO_32_CHARACTERS'],
    ['', '0918', 'Refused: RELEASE_NOT_1_TO_32_CHARACTERS'],
    ['1.0.0', 's'.repeat(129), 'Refused: SCHEMA_VERSION_NOT_1_TO_128_CHARACTERS'],
  ])('release %s, schema %s', (release, schema, expected) => {
    expect(refusal(sealParts, release, schema)).toBe(expected);
  });

  it('refuses a bundled tool built before it knew the rule', () => {
    expect(refusal({}, '1.0.0', '0918')).toBe('Refused: TOOL_NOT_BUILT_seal-parts');
  });

  it('asks before the ledger check, which is the first thing to start a container', () => {
    const script = readFileSync(resolve('infrastructure/scripts/sovereign-backup.mjs'), 'utf8');
    const main = script.slice(script.indexOf('async function main()'));
    expect(main.indexOf('checkBackupNames(tools, values)')).toBeGreaterThan(0);
    expect(main.indexOf('checkBackupNames(tools, values)')).toBeLessThan(
      main.indexOf('checkLedgerBacklog(values)'),
    );
  });
});

describe('the auth-restore one-shot names the database guard that refused it', () => {
  const database = (code: string, message: string) =>
    Object.assign(new Error('Failed query: select identity.begin_auth_restore($1,$2)'), {
      cause: Object.assign(new Error(message), { code }),
    });

  it("reports a guard's fixed code from under the query wrapper", () => {
    expect(restoreCommandReason(database('42501', 'INTERACTIVE_GUARD_TARGET_INVALID'))).toBe(
      'INTERACTIVE_GUARD_TARGET_INVALID',
    );
    expect(restoreCommandReason(database('EN422', 'AUTH_RESTORE_READERS_STILL_CONNECTED'))).toBe(
      'AUTH_RESTORE_READERS_STILL_CONNECTED',
    );
    expect(restoreCommandReason(database('55P03', 'could not obtain lock on row'))).toBe(
      'AUTH_RESTORE_BUSY',
    );
  });

  it.each([
    database(
      '23505',
      'duplicate key value violates unique constraint "scim_tokens_tokenHash_unique"',
    ),
    database('42501', 'permission denied for table scim_tokens'),
    new Error('INTERACTIVE_GUARD_TARGET_INVALID'),
    Object.assign(new Error('NOT_A_DATABASE_CODE'), { code: 'ENOENT' }),
    'INTERACTIVE_GUARD_TARGET_INVALID',
  ])(
    'repeats no database message that is not a fixed code, and nothing without a SQLSTATE: %#',
    (error) => {
      expect(restoreCommandReason(error)).toBe('AUTH_RESTORE_COMMAND_REFUSED');
    },
  );
});
