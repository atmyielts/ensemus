// ADR-028 FD-10 and FD-21, ADR-027 D5. Web takes a model's key and shows what is missing; agent-worker is what
// uses it. If the two read different settings, web offers what the worker refuses, or refuses what it would
// allow, which is how a model could not be added at all. These read the Compose files as text, so a setting
// given to one and not the other fails here and not in front of a person.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { MODEL_ROUTES } from '@ensemus/config/model-routes';
import { checkEndpoint } from '@ensemus/policy/endpoint';
import { evaluationKeyFiles } from '../../infrastructure/scripts/evaluation-key.mjs';
import { createPrivateKey, createPublicKey } from 'node:crypto';
import { OPTIONAL_PINS } from '../helpers/compose-pins';
import { repoRoot } from '../helpers/stack';

type Service = {
  environment?: Record<string, string | null>;
  secrets?: (string | { source: string })[];
  extra_hosts?: string[];
  networks?: string[] | Record<string, { ipv4_address?: string }>;
  profiles?: string[];
  ports?: string[];
};
type Compose = {
  services: Record<string, Service>;
  networks?: Record<string, { internal?: boolean } | null>;
  secrets?: Record<string, { file: string }>;
};
const compose = (name: string) =>
  // Compose's own merge tags mean nothing here: only the plain values are compared.
  parse(readFileSync(join(repoRoot, 'infrastructure/compose', name), 'utf8'), {
    merge: true,
    logLevel: 'silent',
  }) as Compose;

const base = compose('compose.yaml');
const models = compose('compose.models.yaml');
const secretsOf = (service: Service | undefined) =>
  (service?.secrets ?? []).map((item) => (typeof item === 'string' ? item : item.source));

const SHARED = [
  'ENSEMUS_PRIVATE_MODEL_ENDPOINTS',
  'ENSEMUS_MODEL_CREDENTIALS_REVIEWED',
  ...MODEL_ROUTES.map((route) => route.setting),
];

describe('the model settings web and the agent worker share', () => {
  it.each(SHARED)('%s is the same operator setting in both, and empty by default', (setting) => {
    const expected = `\${${setting}:-}`;
    expect(base.services.web?.environment?.[setting]).toBe(expected);
    expect(base.services['agent-worker']?.environment?.[setting]).toBe(expected);
  });

  it.each(['compose.test.yaml', 'sovereign/compose.sovereign.yaml'])(
    'an overlay that changes one changes the other: %s',
    (name) => {
      const { services } = compose(name);
      for (const setting of SHARED) {
        const worker = services['agent-worker']?.environment?.[setting];
        for (const web of ['web', 'web-2'].filter((service) => services[service]))
          expect(services[web]?.environment?.[setting], `${web} ${setting}`).toBe(worker);
      }
    },
  );
});

describe('the optional routes to model providers', () => {
  it('each starts under its own profile, with no target, no secret and no published port', () => {
    expect(Object.keys(models.services).sort()).toEqual(
      [...MODEL_ROUTES.map((route) => route.gateway), 'local-model'].sort(),
    );
    for (const { gateway, setting } of MODEL_ROUTES) {
      const service = models.services[gateway];
      expect(service?.profiles, gateway).toEqual([gateway.replace('egress-', 'model-')]);
      expect(service?.environment?.ENSEMUS_EGRESS_TARGET, gateway).toBe(`\${${setting}:-}`);
      expect(service?.secrets, gateway).toBeUndefined();
      expect(service?.ports, gateway).toBeUndefined();
      expect(Object.keys(service?.networks ?? {}).sort(), gateway).toEqual(['agents', 'outbound']);
    }
  });

  it('reaches a site’s own model server the same way, off and with no target by default', () => {
    const service = models.services['local-model'];
    expect(service?.profiles).toEqual(['model-local']);
    expect(service?.environment?.ENSEMUS_EGRESS_TARGET).toBe('${ENSEMUS_LOCAL_MODEL_TARGET:-}');
    expect([service?.secrets, service?.ports]).toEqual([undefined, undefined]);
    const address = (service?.networks as Record<string, { ipv4_address: string }>).agents
      ?.ipv4_address;
    expect(base.services['agent-worker']?.extra_hosts).toContain(`model.internal:${address}`);
    // The address the Models page takes, once an operator has listed it.
    expect(
      checkEndpoint('local_openai_compatible', 'http://model.internal:2525/v1', {
        privateEndpoints: ['http://model.internal:2525'],
      }),
    ).toMatchObject({ ok: true, viaPrivateAllowlist: true });
  });

  it('leaves the worker itself with no route out, and pins every gateway it may name', () => {
    expect(base.services['agent-worker']?.networks).toEqual(['agents']);
    expect(base.networks?.agents?.internal).toBe(true);
    for (const { gateway } of MODEL_ROUTES) {
      const address = (
        models.services[gateway]?.networks as Record<string, { ipv4_address: string }>
      ).agents?.ipv4_address;
      expect(address?.endsWith(`.${OPTIONAL_PINS['agent-worker']?.[gateway]}`), gateway).toBe(true);
      expect(base.services['agent-worker']?.extra_hosts, gateway).toContain(
        `${gateway}:${address}`,
      );
    }
  });

  it('adds none of them to an installation that asked for none', () => {
    for (const { gateway } of MODEL_ROUTES) expect(base.services).not.toHaveProperty(gateway);
  });
});

describe('the key an assistant’s checks are signed with', () => {
  it('is mounted into the agent worker and nowhere else, and web gets the public half', () => {
    const holding = Object.entries(base.services)
      .filter(([, service]) => secretsOf(service).includes('evaluation_signing_key.pem'))
      .map(([name]) => name);
    expect(holding).toEqual(['agent-worker']);
    expect(secretsOf(base.services.web)).toContain('evaluation_public_key');
    expect(Object.keys(base.services.web?.environment ?? {}).join()).not.toMatch(/SIGNING_KEY/);
    for (const name of ['compose.test.yaml', 'sovereign/compose.sovereign.yaml'])
      for (const [service, { secrets, environment }] of Object.entries(compose(name).services)) {
        expect(JSON.stringify(secrets ?? []), `${name} ${service}`).not.toContain('signing_key');
        expect(Object.keys(environment ?? {}).join(), `${name} ${service}`).not.toMatch(
          /EVALUATION_SIGNING/,
        );
      }
  });

  it('is generated as a pair, under the id the worker signs with', () => {
    const files = evaluationKeyFiles();
    const [id, publicKey] = files.evaluation_public_key.trim().split(':');
    expect(id).toBe(base.services['agent-worker']?.environment?.ENSEMUS_EVALUATION_SIGNING_KEY_ID);
    expect(
      createPublicKey(createPrivateKey(files['evaluation_signing_key.pem'])).export({
        format: 'jwk',
      }).x,
    ).toBe(publicKey);
  });

  it('comes from each site’s own secrets in a bundle install', () => {
    const secrets = compose('sovereign/compose.sovereign.yaml').secrets ?? {};
    for (const name of ['evaluation_public_key', 'evaluation_signing_key.pem'])
      expect(secrets[name]?.file).toMatch(/^\$\{ENSEMUS_SECRETS_DIR:\?/);
  });
});
