// An installation made before the agent worker signed its own checks has no key for it. These run the real
// scripts on a throwaway folder: the check names the one command that fixes it, and that command does.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadEvaluationSigningSettings, loadEvaluationTrustSettings } from '@ensemus/config';
import { evaluationSigner, publicKeyOf } from '@ensemus/application/ai-evaluation-attestation';
import { ADD_EVALUATION_KEY_COMMAND } from '../../infrastructure/scripts/evaluation-key.mjs';
import { repoRoot } from '../helpers/stack';

const PAIR = ['evaluation_public_key', 'evaluation_signing_key.pem'];
let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'ensemus-upgrade-'));
  writeFileSync(join(folder, 'auth_secret'), 'generated');
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

const add = () => {
  const [, script = '', ...args] = ADD_EVALUATION_KEY_COMMAND.split(' ');
  return execFileSync(process.execPath, [script, ...args], {
    cwd: repoRoot,
    env: { ...process.env, ENSEMUS_SECRETS_DIR: folder },
    encoding: 'utf8',
  });
};
const check = () =>
  spawnSync(process.execPath, ['infrastructure/scripts/check-compose-secrets.mjs'], {
    cwd: repoRoot,
    encoding: 'utf8',
    input: JSON.stringify({
      services: {
        web: { secrets: ['auth_secret', PAIR[0]] },
        'agent-worker': { secrets: [{ source: PAIR[1] }] },
      },
      secrets: Object.fromEntries(
        ['auth_secret', ...PAIR].map((name) => [name, { file: join(folder, name) }]),
      ),
    }),
  });

describe('upgrading an installation that has no key for checking assistants', () => {
  it('is told the one command, runs it, and passes', () => {
    const before = check();
    expect(before.status).toBe(1);
    expect(before.stderr).toContain(`Run: ${ADD_EVALUATION_KEY_COMMAND}`);

    add();
    expect(check().status).toBe(0);
    expect(readFileSync(join(folder, 'auth_secret'), 'utf8')).toBe('generated');
    // What web trusts is the key the worker signs with.
    const signing = loadEvaluationSigningSettings({
      ENSEMUS_EVALUATION_SIGNING_KEY_ID: 'ensemus-worker',
      ENSEMUS_EVALUATION_SIGNING_KEY_FILE: join(folder, PAIR[1]!),
    })!;
    expect(
      loadEvaluationTrustSettings({
        ENSEMUS_EVALUATION_WORKER_PUBLIC_KEY_FILE: join(folder, PAIR[0]!),
      }).publicKeys,
    ).toEqual([{ keyId: 'ensemus-worker', publicKey: publicKeyOf(evaluationSigner(signing)) }]);
  });

  it('keeps a pair it already has, and makes a half one whole', () => {
    add();
    const first = PAIR.map((name) => readFileSync(join(folder, name), 'utf8'));
    expect(add()).toContain('Nothing was changed');
    expect(PAIR.map((name) => readFileSync(join(folder, name), 'utf8'))).toEqual(first);
    rmSync(join(folder, PAIR[0]!));
    add();
    expect(PAIR.every((name) => existsSync(join(folder, name)))).toBe(true);
    expect(readFileSync(join(folder, PAIR[1]!), 'utf8')).not.toBe(first[1]);
  });

  it('says nothing about that key when another secret is what is missing', () => {
    add();
    rmSync(join(folder, 'auth_secret'));
    const result = check();
    expect(result.status).toBe(1);
    expect(result.stderr).not.toContain('--add-evaluation-key');
  });
});
