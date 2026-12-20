import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  disposableAirgapProject,
  disposableParityProject,
  releaseImages,
} from '../../infrastructure/scripts/test-stack-settings.mjs';

describe('disposable rehearsal resources', () => {
  it('chooses an owned default and rejects ordinary or unrelated projects before cleanup', () => {
    expect(disposableAirgapProject(undefined, 123)).toBe('ensemus-airgap-123');
    for (const value of [
      'ensemus',
      'ensemus-m4-stack',
      'production',
      '',
      'ensemus-airgap/../live',
      'ENSEMUS-ci',
    ])
      expect(() => disposableAirgapProject(value)).toThrow('No cleanup was performed');
  });
  it('accepts isolated manual, CI and all-gates project names', () => {
    for (const value of [
      'ensemus-m4-airgap',
      'ensemus-airgap-123',
      'ensemus-ci-stack',
      'ensemus-ci-connectors',
      'ensemus-gates-123',
    ])
      expect(disposableAirgapProject(value)).toBe(value);
  });
  it('holds the parity gate to a project of its own in the same way', () => {
    expect(disposableParityProject(undefined, 123)).toBe('ensemus-parity-123');
    for (const value of [
      'ensemus-parity-123',
      'ensemus-m9-parity',
      'ensemus-gates-9',
      'ensemus-ci',
    ])
      expect(disposableParityProject(value)).toBe(value);
    for (const value of [
      'ensemus',
      'compose',
      'production',
      '',
      'ensemus-airgap-1',
      'ensemus-live',
    ])
      expect(() => disposableParityProject(value)).toThrow('No cleanup was performed');
    expect(() => disposableAirgapProject('ensemus-parity-1')).toThrow('No cleanup was performed');
  });
  it("refuses to run the parity gate over an install's own project, before any Docker command", () => {
    const result = spawnSync(
      process.execPath,
      [resolve('infrastructure/scripts/parity-gate.mjs')],
      {
        encoding: 'utf8',
        // No docker on the path, so a gate that got past the guard could not stop or delete anything.
        env: { COMPOSE_PROJECT_NAME: 'ensemus', PATH: '', SystemRoot: process.env.SystemRoot },
      },
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('No cleanup was performed');
    expect(result.stdout).toBe('');
  });
  it('scans the selected images rather than stale default tags', () => {
    expect(
      releaseImages({
        ENSEMUS_WEB_IMAGE: 'ensemus-m4/web:local',
        ENSEMUS_WORKER_IMAGE: 'ensemus-m4/worker:local',
      }),
    ).toEqual({ web: 'ensemus-m4/web:local', worker: 'ensemus-m4/worker:local' });
    expect(releaseImages({ ENSEMUS_WEB_IMAGE: ' ', ENSEMUS_WORKER_IMAGE: '' })).toEqual({
      web: 'ensemus/web:local',
      worker: 'ensemus/worker:local',
    });
  });
});
