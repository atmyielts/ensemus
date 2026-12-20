import { describe, expect, it } from 'vitest';
import { hasModelRoute, loadModelRoutes, MODEL_ROUTES } from './model-routes';

describe('routes to model providers', () => {
  it('has none until an operator names a target', () => {
    expect(loadModelRoutes({})).toEqual([]);
    expect(
      loadModelRoutes(Object.fromEntries(MODEL_ROUTES.map(({ setting }) => [setting, ' ']))),
    ).toEqual([]);
  });

  it("keeps a provider's own name when the target is a site's relay to it", () => {
    expect(loadModelRoutes({ ENSEMUS_EGRESS_OPENAI_TARGET: 'relay.example.invalid:8443' })).toEqual(
      [
        {
          kind: 'openai_hosted',
          host: 'api.openai.com',
          gateway: { host: 'egress-openai', port: 2525 },
        },
      ],
    );
  });

  it('carries only the exact host where each customer has their own', () => {
    const routes = loadModelRoutes({
      ENSEMUS_EGRESS_AZURE_OPENAI_TARGET: 'Example.openai.azure.com:443',
    });
    expect(hasModelRoute(routes, 'https://example.openai.azure.com/openai')).toBe(true);
    expect(hasModelRoute(routes, 'https://other.openai.azure.com/openai')).toBe(false);
    expect(hasModelRoute(routes, 'http://example.openai.azure.com/openai')).toBe(false);
    expect(hasModelRoute(routes, 'not an address')).toBe(false);
  });

  it.each([
    ['ENSEMUS_EGRESS_OPENAI_TARGET', 'https://api.openai.com'],
    ['ENSEMUS_EGRESS_OPENAI_TARGET', 'api.openai.com'],
    ['ENSEMUS_EGRESS_OPENAI_TARGET', 'a.example.invalid:443,b.example.invalid:443'],
    ['ENSEMUS_EGRESS_ANTHROPIC_TARGET', 'api.anthropic.com:0'],
    ['ENSEMUS_EGRESS_BEDROCK_TARGET', 'bedrock-runtime.eu-west-1.amazonaws.com:8443'],
  ])('refuses %s=%s, and names the setting without its value', (setting, value) => {
    expect(() => loadModelRoutes({ [setting]: value })).toThrow(`Invalid ${setting}`);
  });
});
