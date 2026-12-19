import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ConfigError,
  loadTelemetryConfig,
  loadTracingConfig,
  loadEvaluationSigningSettings,
  loadEvaluationTrustSettings,
  loadScriptedModelEndpoints,
  loadSignInProvider,
  loadWebConfig,
  readSecret,
} from './index';
import { loadSovereignConfig } from './sovereign';

describe('loadTracingConfig (ADR-037 D3)', () => {
  const ENDPOINT = 'http://collector.internal:4318/v1/traces';

  it('is off unless an operator names a collector', () => {
    expect(loadTracingConfig({})).toEqual({ enabled: false });
  });

  it('reads a collector, and keeps every trace unless told otherwise', () => {
    expect(loadTracingConfig({ ENSEMUS_OTEL_ENDPOINT: ENDPOINT })).toEqual({
      enabled: true,
      endpoint: ENDPOINT,
      sampleRatio: 1,
    });
    expect(
      loadTracingConfig({ ENSEMUS_OTEL_ENDPOINT: ENDPOINT, ENSEMUS_OTEL_SAMPLE_RATIO: '0.25' }),
    ).toMatchObject({ sampleRatio: 0.25 });
  });

  it.each([
    ['not a URL', 'collector'],
    ['another protocol', 'ftp://collector.internal/v1/traces'],
    ['a username', 'http://someone@collector.internal/v1/traces'],
    ['a password', 'http://someone:sk-CANARY@collector.internal/v1/traces'],
    ['a query', 'http://collector.internal/v1/traces?token=sk-CANARY'],
    ['a fragment', 'http://collector.internal/v1/traces#sk-CANARY'],
  ])('refuses %s, and does not repeat the value', (_label, value) => {
    const load = () => loadTracingConfig({ ENSEMUS_OTEL_ENDPOINT: value });
    expect(load).toThrow(ConfigError);
    expect(load).not.toThrow(/CANARY/);
  });

  it.each(['-0.1', '1.1', 'half'])('refuses a sample ratio of %s', (ratio) => {
    expect(() =>
      loadTracingConfig({ ENSEMUS_OTEL_ENDPOINT: ENDPOINT, ENSEMUS_OTEL_SAMPLE_RATIO: ratio }),
    ).toThrow(ConfigError);
  });

  it('refuses a sample ratio with nowhere to send, which looks on and is not', () => {
    expect(() => loadTracingConfig({ ENSEMUS_OTEL_SAMPLE_RATIO: '0.5' })).toThrow(ConfigError);
  });
});

describe('readSecret', () => {
  it('prefers the mounted file', () => {
    const file = join(mkdtempSync(join(tmpdir(), 'cfg-')), 'secret');
    writeFileSync(file, 'from-file\n');
    expect(readSecret('X', { X_FILE: file, X: 'from-env' })).toBe('from-file');
  });

  it('fails when the secret is missing', () => {
    expect(() => readSecret('X', {})).toThrow(ConfigError);
  });
});

describe('loadWebConfig', () => {
  const valid = { ENSEMUS_MODE: 'sovereign', ENSEMUS_PUBLIC_URL: 'https://e.example' };

  it('parses valid settings and defaults signup to off', () => {
    expect(loadWebConfig(valid)).toEqual({
      mode: 'sovereign',
      publicUrl: 'https://e.example',
      allowSignup: false,
      connectorsEnabled: false,
      mailEnabled: false,
      alerts: { telegramBot: null, pushPublicKey: null },
      frontPage: 'website',
      contacts: { general: null, security: null },
    });
  });

  it('offers alerts only when their public halves are named, and well formed', () => {
    const key = `B${'a'.repeat(86)}`;
    expect(
      loadWebConfig({
        ...valid,
        ENSEMUS_TELEGRAM_BOT_USERNAME: 'EnsemusAlertsBot',
        ENSEMUS_WEB_PUSH_PUBLIC_KEY: key,
      }).alerts,
    ).toEqual({ telegramBot: 'EnsemusAlertsBot', pushPublicKey: key });
    expect(
      loadWebConfig({
        ...valid,
        ENSEMUS_TELEGRAM_BOT_USERNAME: '',
        ENSEMUS_WEB_PUSH_PUBLIC_KEY: '',
      }).alerts,
    ).toEqual({ telegramBot: null, pushPublicKey: null });
    expect(() => loadWebConfig({ ...valid, ENSEMUS_TELEGRAM_BOT_USERNAME: 'not a bot' })).toThrow(
      'ENSEMUS_TELEGRAM_BOT_USERNAME',
    );
    expect(() => loadWebConfig({ ...valid, ENSEMUS_WEB_PUSH_PUBLIC_KEY: 'short' })).toThrow(
      'ENSEMUS_WEB_PUSH_PUBLIC_KEY',
    );
  });

  it('shows the website first and no contact address unless told otherwise', () => {
    const unset = loadWebConfig({ ...valid, ENSEMUS_PUBLIC_CONTACT_EMAIL: '' });
    expect(unset.frontPage).toBe('website');
    expect(unset.contacts).toEqual({ general: null, security: null });
    const set = loadWebConfig({
      ...valid,
      ENSEMUS_FRONT_PAGE: 'sign-in',
      ENSEMUS_PUBLIC_CONTACT_EMAIL: 'hello@e.example',
      ENSEMUS_SECURITY_CONTACT_EMAIL: 'security@e.example',
    });
    expect(set.frontPage).toBe('sign-in');
    expect(set.contacts).toEqual({ general: 'hello@e.example', security: 'security@e.example' });
    expect(() => loadWebConfig({ ...valid, ENSEMUS_FRONT_PAGE: 'none' })).toThrow(
      'ENSEMUS_FRONT_PAGE',
    );
    expect(() => loadWebConfig({ ...valid, ENSEMUS_SECURITY_CONTACT_EMAIL: 'x y' })).toThrow(
      'ENSEMUS_SECURITY_CONTACT_EMAIL',
    );
  });

  it('turns platform email on only when asked', () => {
    expect(loadWebConfig({ ...valid, ENSEMUS_MAIL_ENABLED: 'true' }).mailEnabled).toBe(true);
    expect(() => loadWebConfig({ ...valid, ENSEMUS_MAIL_ENABLED: 'yes' })).toThrow(
      'ENSEMUS_MAIL_ENABLED',
    );
  });

  it('turns connectors on only when asked', () => {
    expect(loadWebConfig({ ...valid, ENSEMUS_CONNECTORS_ENABLED: 'true' }).connectorsEnabled).toBe(
      true,
    );
    expect(() => loadWebConfig({ ...valid, ENSEMUS_CONNECTORS_ENABLED: 'yes' })).toThrow(
      /ENSEMUS_CONNECTORS_ENABLED/,
    );
  });

  it('names the bad field but never its value', () => {
    const run = () => loadWebConfig({ ...valid, ENSEMUS_MODE: 'do-not-echo-me' });
    expect(run).toThrow(/ENSEMUS_MODE/);
    expect(run).not.toThrow(/do-not-echo-me/);
  });
});

describe('loadEvaluationTrustSettings', () => {
  const key = 'A'.repeat(43);

  it('trusts nothing and keeps reports a week when nothing is set', () => {
    expect(loadEvaluationTrustSettings({})).toEqual({ publicKeys: [], maxAgeHours: 168 });
  });

  it('reads two keys at once, which is how a key is rotated', () => {
    expect(
      loadEvaluationTrustSettings({
        ENSEMUS_EVALUATION_PUBLIC_KEYS: ` ci-2026:${key}, ci-2027:${'B'.repeat(43)} `,
        ENSEMUS_EVALUATION_REPORT_MAX_AGE_HOURS: '24',
      }),
    ).toEqual({
      publicKeys: [
        { keyId: 'ci-2026', publicKey: key },
        { keyId: 'ci-2027', publicKey: 'B'.repeat(43) },
      ],
      maxAgeHours: 24,
    });
  });

  it('reads them from a mounted file first, one per line or comma', () => {
    const file = join(mkdtempSync(join(tmpdir(), 'cfg-')), 'keys');
    writeFileSync(file, `ci-2026:${key}\nci-2027:${'C'.repeat(43)}\n`);
    expect(
      loadEvaluationTrustSettings({
        ENSEMUS_EVALUATION_PUBLIC_KEYS_FILE: file,
        ENSEMUS_EVALUATION_PUBLIC_KEYS: `other:${'D'.repeat(43)}`,
      }).publicKeys.map((entry) => entry.keyId),
    ).toEqual(['ci-2026', 'ci-2027']);
  });

  it("trusts this installation's own agent worker beside any other evaluator", () => {
    const file = join(mkdtempSync(join(tmpdir(), 'cfg-')), 'worker-key');
    writeFileSync(file, `ensemus-worker:${'E'.repeat(43)}\n`);
    const own = { ENSEMUS_EVALUATION_WORKER_PUBLIC_KEY_FILE: file };
    expect(loadEvaluationTrustSettings(own).publicKeys.map((entry) => entry.keyId)).toEqual([
      'ensemus-worker',
    ]);
    expect(
      loadEvaluationTrustSettings({
        ...own,
        ENSEMUS_EVALUATION_PUBLIC_KEYS: `ci-2026:${key}`,
      }).publicKeys.map((entry) => entry.keyId),
    ).toEqual(['ci-2026', 'ensemus-worker']);
    // No one else can be listed under the worker's name.
    expect(() =>
      loadEvaluationTrustSettings({
        ...own,
        ENSEMUS_EVALUATION_PUBLIC_KEYS: `ensemus-worker:${key}`,
      }),
    ).toThrow(ConfigError);
  });

  it.each([
    ['no key id', `:${key}`],
    ['a key of the wrong length', 'ci:abc'],
    ['a third part', `ci:${key}:extra`],
    ['the same id twice', `ci:${key},ci:${key}`],
    ['an upper-case id', `CI:${key}`],
  ])('refuses %s, naming the setting and never the value', (_label, value) => {
    expect(() => loadEvaluationTrustSettings({ ENSEMUS_EVALUATION_PUBLIC_KEYS: value })).toThrow(
      new ConfigError('Invalid ENSEMUS_EVALUATION_PUBLIC_KEYS'),
    );
  });

  it.each(['0', '-1', '1.5', 'week', '9000'])('refuses a max age of %s', (value) => {
    expect(() =>
      loadEvaluationTrustSettings({ ENSEMUS_EVALUATION_REPORT_MAX_AGE_HOURS: value }),
    ).toThrow(/ENSEMUS_EVALUATION_REPORT_MAX_AGE_HOURS/);
  });
});

describe('loadScriptedModelEndpoints', () => {
  const model = (endpointUrl: string, modelId = 'some-model') => ({ endpointUrl, modelId });

  it('knows the addresses an operator named, and only by their exact origin', () => {
    const isScripted = loadScriptedModelEndpoints({
      ENSEMUS_SCRIPTED_MODEL_ENDPOINTS: 'http://fake-model:8000, http://other:9000',
    });
    expect(isScripted(model('http://fake-model:8000/v1'))).toBe(true);
    expect(isScripted(model('http://fake-model:8001/v1'))).toBe(false);
    expect(isScripted(model('https://api.openai.com/v1'))).toBe(false);
  });

  it('knows this repository’s stand-in by name with no setting at all', () => {
    const isScripted = loadScriptedModelEndpoints({});
    expect(isScripted(model('http://laptop:8000/v1', 'fake:text'))).toBe(true);
    expect(isScripted(model('http://laptop:8000/v1', 'scripted-test-model'))).toBe(true);
    expect(isScripted(model('http://laptop:11434/v1', 'llama3.1'))).toBe(false);
    // An address nobody can read is not given the benefit of the doubt.
    expect(isScripted(model('not an address'))).toBe(true);
  });
});

describe('loadEvaluationSigningSettings', () => {
  it('is off when no key id is set', () => {
    expect(loadEvaluationSigningSettings({})).toBeNull();
  });

  it('reads the key like any other secret', () => {
    expect(
      loadEvaluationSigningSettings({
        ENSEMUS_EVALUATION_SIGNING_KEY_ID: 'ci-2026',
        ENSEMUS_EVALUATION_SIGNING_KEY: 'pem',
      }),
    ).toEqual({ keyId: 'ci-2026', privateKeyPem: 'pem' });
  });

  it('names the one command that makes a missing pair, from either side', () => {
    const command =
      /Run: node infrastructure\/scripts\/generate-install-secrets\.mjs --add-evaluation-key$/;
    const folder = mkdtempSync(join(tmpdir(), 'cfg-'));
    const empty = join(folder, 'empty');
    writeFileSync(empty, '');
    for (const path of [join(folder, 'absent'), folder, empty]) {
      expect(() =>
        loadEvaluationSigningSettings({
          ENSEMUS_EVALUATION_SIGNING_KEY_ID: 'ensemus-worker',
          ENSEMUS_EVALUATION_SIGNING_KEY_FILE: path,
        }),
      ).toThrow(command);
      expect(() =>
        loadEvaluationTrustSettings({ ENSEMUS_EVALUATION_WORKER_PUBLIC_KEY_FILE: path }),
      ).toThrow(command);
    }
  });

  it('refuses a key id without its key, and a malformed id', () => {
    expect(() =>
      loadEvaluationSigningSettings({ ENSEMUS_EVALUATION_SIGNING_KEY_ID: 'ci-2026' }),
    ).toThrow(ConfigError);
    expect(() =>
      loadEvaluationSigningSettings({
        ENSEMUS_EVALUATION_SIGNING_KEY_ID: 'Has Spaces',
        ENSEMUS_EVALUATION_SIGNING_KEY: 'pem',
      }),
    ).toThrow(ConfigError);
  });
});

describe('loadTelemetryConfig (ADR-037 D3)', () => {
  it('is off when no collector is named, which is the default', () => {
    expect(loadTelemetryConfig({})).toEqual({ enabled: false });
    expect(loadTelemetryConfig({ ENSEMUS_OTEL_ENDPOINT: '' })).toEqual({ enabled: false });
  });

  it('is on with a named collector, and keeps only its origin', () => {
    expect(loadTelemetryConfig({ ENSEMUS_OTEL_ENDPOINT: 'http://otel-collector:4318' })).toEqual({
      enabled: true,
      endpoint: 'http://otel-collector:4318',
      sampleRatio: 1,
      metricIntervalMs: 60_000,
    });
    expect(
      loadTelemetryConfig({
        ENSEMUS_OTEL_ENDPOINT: 'https://collector.example.invalid/',
        ENSEMUS_OTEL_SAMPLE_RATIO: '0.25',
        ENSEMUS_OTEL_METRIC_INTERVAL_SECONDS: '15',
      }),
    ).toEqual({
      enabled: true,
      endpoint: 'https://collector.example.invalid',
      sampleRatio: 0.25,
      metricIntervalMs: 15_000,
    });
  });

  it.each([
    ['not a URL', { ENSEMUS_OTEL_ENDPOINT: 'collector' }],
    ['another scheme', { ENSEMUS_OTEL_ENDPOINT: 'ftp://collector:4318' }],
    ['a credential', { ENSEMUS_OTEL_ENDPOINT: 'http://user:CANARY-PASSWORD@collector:4318' }],
    ['a query', { ENSEMUS_OTEL_ENDPOINT: 'http://collector:4318?token=CANARY-TOKEN' }],
    ['a fragment', { ENSEMUS_OTEL_ENDPOINT: 'http://collector:4318#x' }],
    ['a path', { ENSEMUS_OTEL_ENDPOINT: 'http://collector:4318/v1/traces' }],
    [
      'a ratio above one',
      { ENSEMUS_OTEL_ENDPOINT: 'http://c:4318', ENSEMUS_OTEL_SAMPLE_RATIO: '2' },
    ],
    [
      'a ratio that is no number',
      { ENSEMUS_OTEL_ENDPOINT: 'http://c:4318', ENSEMUS_OTEL_SAMPLE_RATIO: 'x' },
    ],
    [
      'a fast interval',
      { ENSEMUS_OTEL_ENDPOINT: 'http://c:4318', ENSEMUS_OTEL_METRIC_INTERVAL_SECONDS: '1' },
    ],
    ['a ratio with no collector', { ENSEMUS_OTEL_SAMPLE_RATIO: '0.5' }],
    ['an interval with no collector', { ENSEMUS_OTEL_METRIC_INTERVAL_SECONDS: '30' }],
  ])('refuses %s, naming the setting and never the value', (_label, env) => {
    let error: unknown;
    try {
      loadTelemetryConfig(env);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(ConfigError);
    expect((error as Error).message).toMatch(/ENSEMUS_OTEL_/);
    expect((error as Error).message).not.toMatch(/CANARY/);
  });
});

describe('the settings Compose passes empty when an operator has not set them (ADR-073 D4)', () => {
  it('keeps an archive for a day unless told otherwise', () => {
    const hours = (value?: string) =>
      loadSovereignConfig(value === undefined ? {} : { ENSEMUS_EXPORT_RETENTION_HOURS: value })
        .exportRetentionHours;
    expect([hours(), hours(''), hours('72')]).toEqual([24, 24, 72]);
    for (const wrong of ['0', '1.5', '8761', 'a day']) expect(() => hours(wrong)).toThrow();
  });

  it('has one sign-in provider for everyone only when an address is given', () => {
    const set = {
      ENSEMUS_OIDC_DISCOVERY_URL: 'https://id.example.com/.well-known/openid-configuration',
      ENSEMUS_OIDC_CLIENT_ID: 'client',
      ENSEMUS_OIDC_CLIENT_SECRET: 'generated-test-value',
    };
    expect(loadSignInProvider({})).toBeNull();
    expect(
      loadSignInProvider({
        ENSEMUS_OIDC_DISCOVERY_URL: '',
        ENSEMUS_OIDC_CLIENT_ID: '',
        ENSEMUS_OIDC_CLIENT_SECRET: '',
        ENSEMUS_OIDC_CLIENT_SECRET_FILE: '',
        ENSEMUS_OIDC_NAME: '',
      }),
    ).toBeNull();
    expect(loadSignInProvider({ ...set, ENSEMUS_OIDC_NAME: ' Example ' })).toEqual({
      name: 'Example',
      oidc: {
        providerId: 'company-sso',
        discoveryUrl: set.ENSEMUS_OIDC_DISCOVERY_URL,
        clientId: 'client',
        clientSecret: 'generated-test-value',
      },
    });
    expect(loadSignInProvider({ ...set, ENSEMUS_OIDC_NAME: '' })?.name).toBe(
      'your company account',
    );
    expect(() => loadSignInProvider({ ...set, ENSEMUS_OIDC_CLIENT_SECRET: '' })).toThrow(
      ConfigError,
    );
    expect(() => loadSignInProvider({ ...set, ENSEMUS_OIDC_NAME: 'x'.repeat(61) })).toThrow(
      ConfigError,
    );
  });
});
