// ADR-073 D4: each setting a service reads reaches it through Compose, empty when an operator has not set it,
// and a file is mounted only by an optional overlay. What each reader makes of empty is tested beside it.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';

type Service = { environment?: Record<string, string>; secrets?: string[] };
type Compose = { services: Record<string, Service>; secrets?: Record<string, { file: string }> };
const compose = (name: string) =>
  parse(readFileSync(`infrastructure/compose/${name}`, 'utf8'), { merge: true }) as Compose;
const base = compose('compose.yaml');
const guide = readFileSync('docs/guides/operator/configuration.md', 'utf8');

const SEALED = ['worker', 'agent-worker', 'connector-worker', 'mail-worker'];
const SETTINGS: Record<string, string[]> = {
  ENSEMUS_EXPORT_RETENTION_HOURS: ['worker'],
  ENSEMUS_MAIL_CA_FILE: ['mail-worker'],
  ENSEMUS_SECRET_CANARIES_FILE: ['agent-worker', 'knowledge-worker'],
  ENSEMUS_AGENT_CONTEXT_MAX_CHARS: ['agent-worker'],
  ENSEMUS_AGENT_ARTIFACT_MAX_BYTES: ['agent-worker'],
  ENSEMUS_OIDC_DISCOVERY_URL: ['web'],
  ENSEMUS_OIDC_CLIENT_ID: ['web'],
  ENSEMUS_OIDC_NAME: ['web'],
  SECRET_SEALING_PREVIOUS_PRIVATE_KEY_FILE: SEALED,
};

describe('settings an operator may leave unset', () => {
  it.each(Object.entries(SETTINGS))('%s goes to the services that read it, empty', (name, to) => {
    const passed = Object.entries(base.services)
      .filter(([, service]) => service.environment && Object.hasOwn(service.environment, name))
      .map(([service]) => service);
    expect(passed.sort()).toEqual([...to].sort());
    for (const service of to)
      expect(base.services[service]!.environment![name]).toBe(`\${${name}:-}`);
    expect(guide).toContain(name.replace(/_FILE$/, ''));
  });

  // tests/stack/platform.test.ts holds the assembled stack to the same: only the connector worker has one.
  it('names no client secret for the web tier until the sign-in overlay is used', () => {
    expect(Object.keys(base.services.web!.environment!).join()).not.toMatch(/CLIENT_SECRET/);
    expect(guide).toContain('ENSEMUS_OIDC_CLIENT_SECRET');
  });

  it.each([
    ['compose.sealing-rotation.yaml', 'SECRET_SEALING_PREVIOUS_PRIVATE_KEY_FILE', SEALED],
    ['compose.sign-in.yaml', 'ENSEMUS_OIDC_CLIENT_SECRET_FILE', ['web']],
    ['compose.mail-ca.yaml', 'ENSEMUS_MAIL_CA_FILE', ['mail-worker']],
    [
      'compose.secret-canaries.yaml',
      'ENSEMUS_SECRET_CANARIES_FILE',
      ['agent-worker', 'knowledge-worker'],
    ],
  ])('%s mounts one file where its setting says, and changes nothing else', (file, name, to) => {
    const overlay = compose(file);
    expect(Object.keys(overlay.services).sort()).toEqual([...to].sort());
    const [secret, ...more] = Object.keys(overlay.secrets!);
    expect(more).toEqual([]);
    for (const service of to)
      expect(overlay.services[service]).toEqual({
        environment: { [name]: `/run/secrets/${secret}` },
        secrets: [secret],
      });
    expect(Object.keys(base.secrets!)).not.toContain(secret);
  });
});
