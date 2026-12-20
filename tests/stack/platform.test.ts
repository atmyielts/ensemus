// PLAT-11, PLAT-12, PLAT-15, ASSUR-01, ID-03, SEC-10, NEXT-02, NEXT-04, against built images.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { connectClient, startProbe } from '@ensemus/workflows/client';
import {
  pinProblems,
  pinsOf,
  SHIPPED_CONNECTIONS,
  TEST_CONNECTIONS,
  type ResolvedConfig,
} from '../helpers/compose-pins';
import { compose, repoRoot, secret, urls } from '../helpers/stack';
import { createOrganization, openAppDatabase } from '@ensemus/database';
import { WorkflowFailedError } from '@temporalio/client';
import { releaseProbeSignal } from '@ensemus/workflows/workflows';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // The proxy uses a local test certificate.

const BASE = process.env.ENSEMUS_TEST_BASE ?? 'https://localhost:8443';
const PASSWORD = 'correct horse battery staple';
const inContainer = (service: string, ...args: string[]) => compose('exec', '-T', service, ...args);
const nodeIn = (service: string, script: string) => inContainer(service, 'node', '-e', script);

async function signUp() {
  const email = `${randomUUID()}@example.invalid`;
  const response = await fetch(`${BASE}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: BASE },
    body: JSON.stringify({ name: 'Stack User', email, password: PASSWORD }),
  });
  expect(response.status).toBe(200);
  const { user } = (await response.json()) as { user: { id: string } };
  const cookie = response.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
  return { userId: user.id, cookie };
}

describe('web tier behind the proxy', () => {
  it('reports ready, naming no versions or dependencies', async () => {
    const response = await fetch(`${BASE}/api/health/ready`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ready' });
  });

  it('sends security headers and hides the framework', async () => {
    const { headers } = await fetch(`${BASE}/sign-in`);
    expect(headers.get('x-powered-by')).toBeNull();
    expect(headers.get('x-frame-options')).toBe('DENY');
    expect(headers.get('x-content-type-options')).toBe('nosniff');
    expect(headers.get('strict-transport-security')).toContain('max-age');
  });

  it('shows anonymous visitors the public front page, and starts no session', async () => {
    const response = await fetch(`${BASE}/`, { redirect: 'manual' });
    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(await response.text()).toContain('beside your people');
  });

  it('sends anonymous visitors to sign-in from any page of an organization', async () => {
    const response = await fetch(`${BASE}/o/${randomUUID()}`, { redirect: 'manual' });
    expect([303, 307]).toContain(response.status);
    expect(response.headers.get('location')).toContain('/sign-in');
  });

  it('sets a Secure, HttpOnly session cookie', async () => {
    const response = await fetch(`${BASE}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: BASE },
      body: JSON.stringify({
        name: 'Cookie',
        email: `${randomUUID()}@example.invalid`,
        password: PASSWORD,
      }),
    });
    const cookie = response.headers.getSetCookie().find((c) => c.includes('session_token'));
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/Secure/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it('refuses an auth request from another origin', async () => {
    const response = await fetch(`${BASE}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
      body: JSON.stringify({
        name: 'x',
        email: `${randomUUID()}@example.invalid`,
        password: PASSWORD,
      }),
    });
    expect(response.status).toBe(403);
  });
});

describe('two tenants through the real pages', () => {
  const app = () => openAppDatabase(urls.app());
  let orgId: string;
  let member: { cookie: string; userId: string };
  let outsider: { cookie: string; userId: string };
  let database: ReturnType<typeof app>;
  const orgName = `Org ${randomUUID()}`;

  beforeAll(async () => {
    database = app();
    member = await signUp();
    outsider = await signUp();
    ({ organizationId: orgId } = await createOrganization(database.db, {
      userId: member.userId,
      name: orgName,
      commercialMode: 'sovereign',
    }));
  });
  afterAll(() => database?.close());

  it('shows the organization to its member', async () => {
    const response = await fetch(`${BASE}/o/${orgId}`, { headers: { cookie: member.cookie } });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain(orgName);
  });

  it('gives an outsider the same 404 as a missing organization, with no content', async () => {
    const forbidden = await fetch(`${BASE}/o/${orgId}`, { headers: { cookie: outsider.cookie } });
    const missing = await fetch(`${BASE}/o/${randomUUID()}`, {
      headers: { cookie: outsider.cookie },
    });
    expect(forbidden.status).toBe(404);
    expect(missing.status).toBe(404);
    expect(await forbidden.text()).not.toContain(orgName);
  });

  it('never lists another tenant on the home page', async () => {
    const response = await fetch(`${BASE}/`, { headers: { cookie: outsider.cookie } });
    expect(await response.text()).not.toContain(orgName);
  });
});

describe('web tier isolation (ADR-024 D3, D5)', () => {
  it('shares no network with Temporal', () => {
    const networksOf = (service: string) =>
      Object.keys(
        JSON.parse(
          execFileSync(
            'docker',
            [
              'inspect',
              compose('ps', '-q', service).trim(),
              '--format',
              '{{json .NetworkSettings.Networks}}',
            ],
            { encoding: 'utf8' },
          ),
        ),
      );
    const web = networksOf('web');
    expect(web.length).toBeGreaterThan(0);
    for (const network of networksOf('temporal')) expect(web).not.toContain(network);
  });

  // This lookup is itself an outbound DNS query, so the air-gap gate would rightly count it.
  it.skipIf(process.env.ENSEMUS_COMPOSE_AIRGAP)('cannot resolve Temporal by name', () => {
    const output = nodeIn(
      'web',
      `require('dns').lookup('temporal',(e)=>{process.stdout.write(e?'blocked':'resolved')})`,
    );
    expect(output).toBe('blocked');
  });

  it('cannot reach Temporal by IP address, on any of its networks', () => {
    // Read from Docker, not looked up in a container: a lookup would itself be outbound DNS.
    const addresses = execFileSync(
      'docker',
      [
        'inspect',
        compose('ps', '-q', 'temporal').trim(),
        '--format',
        '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}',
      ],
      { encoding: 'utf8' },
    )
      .trim()
      .split(/\s+/);
    expect(addresses.length).toBeGreaterThanOrEqual(2);
    for (const address of addresses) {
      const output = nodeIn(
        'web',
        `const s=require('net').connect({host:'${address}',port:7233,timeout:3000});` +
          `s.on('connect',()=>{process.stdout.write('connected');s.destroy()});` +
          `s.on('timeout',()=>{process.stdout.write('blocked');s.destroy()});` +
          `s.on('error',()=>process.stdout.write('blocked'));`,
      );
      expect(output, address).toBe('blocked');
    }
  });

  it('publishes no port except the proxy, in the deployed configuration', () => {
    // Asks Compose for the resolved base file, without the test overlay.
    const config = JSON.parse(
      execFileSync(
        'docker',
        ['compose', '-f', 'infrastructure/compose/compose.yaml', 'config', '--format', 'json'],
        { cwd: repoRoot, encoding: 'utf8' },
      ),
    ) as { services: Record<string, { ports?: unknown[] }> };
    const publishing = Object.entries(config.services)
      .filter(([, service]) => service.ports?.length)
      .map(([name]) => name);
    expect(publishing).toEqual(['proxy']);
  });

  const resolvedConfig = (...files: string[]) =>
    JSON.parse(
      execFileSync(
        'docker',
        ['compose', ...files.flatMap((file) => ['-f', file]), 'config', '--format', 'json'],
        { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, COMPOSE_PROFILES: '' } },
      ),
    ) as ResolvedConfig;

  it('pins every internal name a service could look up, so an outage sends none off the network', () => {
    const config = resolvedConfig('infrastructure/compose/compose.yaml');
    expect(pinProblems(config, SHIPPED_CONNECTIONS)).toEqual([]);
    expect(pinsOf(config, 'web')).not.toHaveProperty('temporal');
  });

  // The air-gap gate runs with this overlay, and its second replica has to hold to the same rule.
  it('pins the names the test overlay adds as well', () => {
    const config = resolvedConfig(
      'infrastructure/compose/compose.yaml',
      'infrastructure/compose/compose.test.yaml',
    );
    expect(pinProblems(config, TEST_CONNECTIONS)).toEqual([]);
    expect(pinsOf(config, 'web-2')).not.toHaveProperty('temporal');
  });

  describe('with the connectors profile (ADR-027 D5)', () => {
    type Resolved = {
      services: Record<
        string,
        {
          networks?: Record<string, { ipv4_address?: string } | null>;
          extra_hosts?: string[] | Record<string, string | string[]>;
          secrets?: unknown[];
          ports?: unknown[];
          profiles?: string[];
          environment?: Record<string, string | null>;
          read_only?: boolean;
        }
      >;
      networks: Record<string, { internal?: boolean }>;
    };
    const resolved = (...profiles: string[]) =>
      JSON.parse(
        execFileSync(
          'docker',
          [
            'compose',
            ...profiles.flatMap((profile) => ['--profile', profile]),
            '-f',
            'infrastructure/compose/compose.yaml',
            'config',
            '--format',
            'json',
          ],
          {
            cwd: repoRoot,
            encoding: 'utf8',
            // Exactly the profiles named here, whatever the step running this test has set.
            env: { ...process.env, COMPOSE_PROFILES: '' },
          },
        ),
      ) as Resolved;
    // The relay's gateway, and one per provider route for Google Workspace and Microsoft 365 (ADR-038),
    // each at its pinned address on `connectors` and with the setting that names its one target.
    const ROUTE_GATEWAYS = {
      'egress-google-api': { address: /\.5\.13$/, target: 'ENSEMUS_EGRESS_GOOGLE_API_TARGET' },
      'egress-google-oauth': { address: /\.5\.14$/, target: 'ENSEMUS_EGRESS_GOOGLE_OAUTH_TARGET' },
      'egress-ms-graph': { address: /\.5\.15$/, target: 'ENSEMUS_EGRESS_MS_GRAPH_TARGET' },
      'egress-ms-login': { address: /\.5\.16$/, target: 'ENSEMUS_EGRESS_MS_LOGIN_TARGET' },
      'egress-google-gmail': { address: /\.5\.17$/, target: 'ENSEMUS_EGRESS_GOOGLE_GMAIL_TARGET' },
      'egress-google-docs': { address: /\.5\.18$/, target: 'ENSEMUS_EGRESS_GOOGLE_DOCS_TARGET' },
      'egress-google-sheets': {
        address: /\.5\.19$/,
        target: 'ENSEMUS_EGRESS_GOOGLE_SHEETS_TARGET',
      },
      'egress-paddle': { address: /\.5\.20$/, target: 'ENSEMUS_EGRESS_PADDLE_TARGET' },
    } as const;
    const GATEWAYS = ['egress-gateway', ...Object.keys(ROUTE_GATEWAYS)].sort();
    const NEW_SERVICES = ['connector-worker', ...GATEWAYS];
    const OPTIONAL_PROFILES = ['suite-google', 'suite-microsoft', 'checkout-paddle'];
    const routeProfile = (gateway: string) =>
      gateway.startsWith('egress-google')
        ? 'suite-google'
        : gateway.startsWith('egress-ms')
          ? 'suite-microsoft'
          : 'checkout-paddle';
    const networksOf = (config: Resolved, service: string) =>
      Object.keys(config.services[service]?.networks ?? {}).sort();
    const pinsOf = (config: Resolved, service: string) => {
      const hosts = config.services[service]?.extra_hosts ?? [];
      const pairs: [string, string][] = Array.isArray(hosts)
        ? hosts.map((entry) => {
            const [name = '', address = ''] = entry.split(/[:=]/);
            return [name, address];
          })
        : Object.entries(hosts).map(([name, value]) => [name, [value].flat()[0] ?? '']);
      return Object.fromEntries(pairs);
    };

    it('adds nothing without the profile', () => {
      const config = resolved();
      for (const service of NEW_SERVICES) expect(config.services).not.toHaveProperty(service);
      expect(config.networks).not.toHaveProperty('outbound');
    });

    it('starts only the worker and SMTP gateway without optional provider profiles', () => {
      const without = Object.keys(resolved().services);
      const config = resolved('connectors');
      expect(Object.keys(config.services).sort()).toEqual(
        [...without, 'connector-worker', 'egress-gateway'].sort(),
      );
      for (const service of ['connector-worker', 'egress-gateway']) {
        expect(config.services[service]?.profiles, service).toEqual(['connectors']);
        expect(config.services[service]?.read_only, service).toBe(true);
      }
    });

    it.each(OPTIONAL_PROFILES)('starts only the selected provider relays with %s', (profile) => {
      const without = Object.keys(resolved('connectors').services);
      const gateways = Object.keys(ROUTE_GATEWAYS).filter(
        (gateway) => routeProfile(gateway) === profile,
      );
      const config = resolved('connectors', profile);
      expect(Object.keys(config.services).sort()).toEqual([...without, ...gateways].sort());
      for (const gateway of gateways) {
        expect(config.services[gateway]?.profiles, gateway).toEqual([profile]);
        expect(config.services[gateway]?.read_only, gateway).toBe(true);
      }
    });

    it('puts the connector worker on the internal network alone, with every name pinned', () => {
      const config = resolved('connectors', ...OPTIONAL_PROFILES);
      expect(networksOf(config, 'connector-worker')).toEqual(['connectors']);
      expect(config.networks.connectors?.internal).toBe(true);
      const addressOn = (service: string) =>
        config.services[service]?.networks?.connectors?.ipv4_address;
      expect(addressOn('postgres')).toMatch(/\.5\.10$/);
      expect(addressOn('temporal')).toMatch(/\.5\.11$/);
      expect(addressOn('egress-gateway')).toMatch(/\.5\.12$/);
      for (const [gateway, { address }] of Object.entries(ROUTE_GATEWAYS))
        expect(addressOn(gateway), gateway).toMatch(address);
      expect(pinsOf(config, 'connector-worker')).toEqual({
        postgres: addressOn('postgres'),
        temporal: addressOn('temporal'),
        ...Object.fromEntries(GATEWAYS.map((gateway) => [gateway, addressOn(gateway)])),
        // Optional adapter relays retain pins even when absent, so their names cannot leave the network.
        'egress-crm': `${process.env.ENSEMUS_NETWORK_PREFIX ?? '172.30'}.5.21`,
        'egress-ticketing': `${process.env.ENSEMUS_NETWORK_PREFIX ?? '172.30'}.5.22`,
        'egress-accounting': `${process.env.ENSEMUS_NETWORK_PREFIX ?? '172.30'}.5.23`,
        'egress-meeting-notes': `${process.env.ENSEMUS_NETWORK_PREFIX ?? '172.30'}.5.24`,
        'egress-mcp': `${process.env.ENSEMUS_NETWORK_PREFIX ?? '172.30'}.5.25`,
      });
      const secrets = (config.services['connector-worker']?.secrets ?? []) as { source: string }[];
      expect(secrets.map(({ source }) => source).sort()).toEqual([
        'db_connector_url',
        'db_secrets_url',
        'sealing_private_key.pem',
        'temporal_codec_key',
      ]);
    });

    it('requires TLS to the relay unless an operator says otherwise', () => {
      const config = resolved('connectors');
      expect(config.services['connector-worker']?.environment?.ENSEMUS_SMTP_TLS).toBe(
        process.env.ENSEMUS_SMTP_TLS ?? 'required',
      );
    });

    it('lets only the gateways out, and gives them no secret', () => {
      const config = resolved('connectors', ...OPTIONAL_PROFILES);
      expect(config.networks.outbound?.internal ?? false).toBe(false);
      for (const gateway of GATEWAYS) {
        expect(networksOf(config, gateway), gateway).toEqual(['connectors', 'outbound']);
        expect(config.services[gateway]?.secrets ?? [], gateway).toEqual([]);
        const env = JSON.stringify(config.services[gateway]?.environment ?? {});
        expect(env, gateway).not.toMatch(/DATABASE|SECRET|KEY|PASSWORD/);
      }
      const onOutbound = Object.keys(config.services)
        .filter((service) => networksOf(config, service).includes('outbound'))
        .sort();
      expect(onOutbound).toEqual(GATEWAYS);
    });

    it('holds web and everything else off the connectors network', () => {
      const config = resolved('connectors', ...OPTIONAL_PROFILES);
      const onConnectors = Object.keys(config.services)
        .filter((service) => networksOf(config, service).includes('connectors'))
        .sort();
      expect(onConnectors).toEqual(
        ['connector-worker', ...GATEWAYS, 'postgres', 'temporal'].sort(),
      );
      expect(networksOf(config, 'web')).not.toContain('connectors');
    });

    it('gives web the switch, off by default, and publishes no new port', () => {
      const config = resolved('connectors');
      expect(config.services.web?.environment?.ENSEMUS_CONNECTORS_ENABLED).toBe(
        process.env.ENSEMUS_CONNECTORS_ENABLED ?? 'false',
      );
      const publishing = Object.entries(config.services)
        .filter(([, service]) => service.ports?.length)
        .map(([name]) => name);
      expect(publishing).toEqual(['proxy']);
    });

    it('leaves every gateway no target unless an operator sets one', () => {
      const config = resolved('connectors', ...OPTIONAL_PROFILES);
      expect(config.services['egress-gateway']?.environment?.ENSEMUS_EGRESS_TARGET).toBe(
        process.env.ENSEMUS_EGRESS_TARGET ?? '',
      );
      for (const [gateway, { target }] of Object.entries(ROUTE_GATEWAYS))
        expect(config.services[gateway]?.environment?.ENSEMUS_EGRESS_TARGET, gateway).toBe(
          process.env[target] ?? '',
        );
    });

    it("keeps the operator's client secrets on the connector worker alone, and web to public IDs", () => {
      const config = resolved('connectors');
      const holding = Object.entries(config.services)
        .filter(([, service]) =>
          /CLIENT_SECRET/.test(Object.keys(service.environment ?? {}).join()),
        )
        .map(([name]) => name);
      expect(holding).toEqual(['connector-worker']);
      const web = config.services.web?.environment ?? {};
      expect(web.ENSEMUS_GOOGLE_CLIENT_ID).toBe(process.env.ENSEMUS_GOOGLE_CLIENT_ID ?? '');
      expect(web.ENSEMUS_MICROSOFT_CLIENT_ID).toBe(process.env.ENSEMUS_MICROSOFT_CLIENT_ID ?? '');
      // The exchange has to name the app the consent URL named, so both read the one setting.
      const worker = config.services['connector-worker']?.environment ?? {};
      expect(worker.ENSEMUS_OAUTH_GOOGLE_CLIENT_ID).toBe(web.ENSEMUS_GOOGLE_CLIENT_ID);
      expect(worker.ENSEMUS_OAUTH_MICROSOFT_CLIENT_ID).toBe(web.ENSEMUS_MICROSOFT_CLIENT_ID);
    });
  });

  it('control: the worker can reach Temporal the same way', () => {
    const output = nodeIn(
      'worker',
      `const s=require('net').connect({host:'temporal',port:7233,timeout:3000});` +
        `s.on('connect',()=>{process.stdout.write('connected');s.destroy()});` +
        `s.on('error',()=>process.stdout.write('blocked'));`,
    );
    expect(output).toBe('connected');
  });

  it('has no Temporal code in the web image', () => {
    const output = inContainer(
      'web',
      'sh',
      '-c',
      'ls /app/node_modules/.pnpm | grep -c temporalio || true',
    );
    expect(output.trim()).toBe('0');
  });

  it('holds no private key, in its secrets or its environment', () => {
    const mounted = inContainer('web', 'ls', '/run/secrets');
    expect(mounted).toContain('sealing_public_key.pem');
    expect(mounted).not.toContain('private');
    expect(mounted).not.toContain('temporal_codec_key');
    expect(mounted).not.toContain('db_secrets_url');
    expect(mounted).not.toContain('db_agent_url');
    expect(mounted).not.toContain('db_dispatcher_url');
    // Each worker's own login stays with that worker (ADR-039), so the web tier cannot act as one.
    for (const worker of ['db_worker_url', 'db_connector_url', 'db_knowledge_url'])
      expect(mounted).not.toContain(worker);
    // The endpoint allowlist is public configuration. Check secret-bearing names and actual key
    // material, without printing all environment values when an assertion fails.
    const inspected = JSON.parse(
      nodeIn(
        'web',
        `process.stdout.write(JSON.stringify({
      forbiddenNames:Object.keys(process.env).filter(name=>
        /PRIVATE|TEMPORAL_CODEC_KEY|DATABASE_URL_(?:SECRETS|AGENT|DISPATCHER)/.test(name) &&
        name!=='ENSEMUS_PRIVATE_MODEL_ENDPOINTS'),
      privateKeyMaterial:Object.values(process.env).some(value=>/-----BEGIN (?:[A-Z ]+)?PRIVATE KEY-----/.test(value))
    }))`,
      ),
    ) as { forbiddenNames: string[]; privateKeyMaterial: boolean };
    expect(inspected.forbiddenNames).toEqual([]);
    expect(inspected.privateKeyMaterial).toBe(false);
  });

  it('cannot read sealed secrets with its own database credentials', () => {
    const output = nodeIn(
      'web',
      `const {Client}=require('/app/node_modules/.pnpm/node_modules/pg');` +
        `const c=new Client({connectionString:require('fs').readFileSync('/run/secrets/db_app_url','utf8').trim()});` +
        `c.connect().then(()=>c.query('select * from secrets.sealed_secrets')).then(()=>process.stdout.write('read'),e=>process.stdout.write(e.code)).finally(()=>c.end())`,
    );
    expect(output).toBe('42501');
  });

  it('runs as a non-root user on a read-only filesystem', () => {
    expect(inContainer('web', 'id', '-u').trim()).not.toBe('0');
    expect(inContainer('worker', 'id', '-u').trim()).not.toBe('0');
    const output = nodeIn(
      'web',
      `try{require('fs').writeFileSync('/app/x','x');process.stdout.write('wrote')}catch{process.stdout.write('denied')}`,
    );
    expect(output).toBe('denied');
  });
});

describe('secrets in what the browser receives (SEC-10, NEXT-02)', () => {
  const secretValues = () =>
    readdirSync(join(repoRoot, '.local', 'secrets'))
      .filter((f) => !f.endsWith('public_key.pem'))
      .map((f) => readFileSync(join(repoRoot, '.local', 'secrets', f), 'utf8').trim());

  it('sends no secret value in any page or script', async () => {
    const { cookie } = await signUp();
    const pages = await Promise.all(
      ['/', '/sign-in', '/sign-up', '/api/health/ready', '/api/auth/get-session'].map((path) =>
        fetch(`${BASE}${path}`, { headers: { cookie } }).then((r) => r.text()),
      ),
    );
    const scripts = [...pages.join('').matchAll(/\/_next\/static\/[^"'\\ ]+\.js/g)].map(
      (m) => m[0],
    );
    expect(scripts.length).toBeGreaterThan(0);
    const bundles = await Promise.all(
      [...new Set(scripts)].map((s) => fetch(`${BASE}${s}`).then((r) => r.text())),
    );
    const received = [...pages, ...bundles].join('\n');
    for (const value of secretValues()) expect(received.includes(value)).toBe(false);
  });

  it('bakes no secret into the images', () => {
    const scan = (service: string, value: string) =>
      inContainer(
        service,
        'sh',
        '-c',
        `grep -rlF -- "$0" /app 2>/dev/null | head -1 || true`,
        value,
      ).trim();
    for (const name of ['auth_secret', 'db_app_password', 'temporal_codec_key']) {
      expect(scan('web', secret(name)), name).toBe('');
      expect(scan('worker', secret(name)), name).toBe('');
    }
    // Reads every file in both images six times, which takes minutes on Docker Desktop.
  }, 300_000);

  it('refuses to start without a per-deployment Server Action key', () => {
    const result = spawnSync('docker', ['run', '--rm', 'ensemus/web:local'], { encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Refusing to start');
  });

  it('leaves the unused LGPL image library out of the web image', () => {
    const output = inContainer('web', 'sh', '-c', 'find /app -type d -path "*@img*" | wc -l');
    expect(output.trim()).toBe('0');
  });
});

describe('durable execution, independent of the web tier (PLAT-12, NEXT-04)', () => {
  let temporal: Awaited<ReturnType<typeof connectClient>>;

  beforeAll(async () => {
    temporal = await connectClient({
      address: '127.0.0.1:57233',
      namespace: 'default',
      codecKey: secret('temporal_codec_key'),
    });
  });
  afterAll(() => temporal?.close());

  const logs = () => compose('logs', '--no-log-prefix', 'worker');

  it('keeps running while the web tier restarts', async () => {
    const probeId = randomUUID();
    const handle = await startProbe(temporal.client, { probeId });
    compose('restart', 'web');
    await handle.signal(releaseProbeSignal);
    await expect(handle.result()).resolves.toEqual({ probeId, outcome: 'completed', steps: 2 });
  });

  it('resumes a waiting workflow after the worker restarts', async () => {
    const probeId = randomUUID();
    const handle = await startProbe(temporal.client, { probeId });
    await expect.poll(logs, { timeout: 30_000 }).toContain(probeId);
    compose('restart', 'worker');
    await handle.signal(releaseProbeSignal);
    await expect(handle.result()).resolves.toMatchObject({ probeId, outcome: 'completed' });
  });

  it('honors cancellation', async () => {
    const handle = await startProbe(temporal.client, { probeId: randomUUID() });
    await handle.cancel();
    await expect(handle.result()).rejects.toBeInstanceOf(WorkflowFailedError);
  });

  it('logs identifiers only', async () => {
    const output = logs();
    expect(output).toContain('probe.step');
    expect(output).not.toMatch(/password|BEGIN PRIVATE/i);
  });
});

describe('database in the deployed stack', () => {
  it('applied migrations through the one-shot job', async () => {
    const client = new pg.Client({ connectionString: urls.superuser() });
    await client.connect();
    const { rows } = await client.query(
      'select count(*)::int as n from drizzle.__drizzle_migrations',
    );
    expect(rows[0].n).toBeGreaterThanOrEqual(2);
    await client.end();
  });

  // ADR-039 D1: the workers stopped sharing the web tier's login. Each worker refuses to start under any
  // login but its own, so a running worker configured with its own name has logged in as itself. Only the
  // user name in each URL is printed, never the URL.
  it('has each worker logged in as itself, and the web tier as ensemus_app', async () => {
    const userIn = (service: string) =>
      nodeIn(
        service,
        `process.stdout.write(new URL(require('fs').readFileSync(process.env.DATABASE_URL_APP_FILE,'utf8').trim()).username)`,
      );
    expect(userIn('web')).toBe('ensemus_app');
    expect(userIn('worker')).toBe('ensemus_worker');
    expect(userIn('knowledge-worker')).toBe('ensemus_knowledge');
    const client = new pg.Client({ connectionString: urls.superuser() });
    await client.connect();
    try {
      const { rows: roles } = await client.query<{ rolname: string; parents: string[] }>(
        `select r.rolname, array(select p.rolname::text from pg_auth_members m join pg_roles p on p.oid = m.roleid
                                  where m.member = r.oid order by 1) as parents
           from pg_roles r where r.rolname in ('ensemus_worker','ensemus_connector','ensemus_knowledge')
          order by 1`,
      );
      expect(roles).toEqual([
        { rolname: 'ensemus_connector', parents: ['ensemus_app'] },
        { rolname: 'ensemus_knowledge', parents: ['ensemus_app'] },
        { rolname: 'ensemus_worker', parents: ['ensemus_app'] },
      ]);
    } finally {
      await client.end();
    }
  });
});
