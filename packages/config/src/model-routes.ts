// How agent-worker reaches a model provider from a network with no route out (ADR-027 D5, ADR-028 FD-2,
// FD-10). One gateway for each provider, started under its own Compose profile with the one target an
// operator set. Both the agent worker and the web tier read the same settings: the worker to know where to
// connect, and web only to say on the Models page that a provider cannot be reached yet. Nothing a tenant
// writes can add a route or change one.
import type { ProviderKind } from '@ensemus/domain/ai';
import { ConfigError } from './index';

type RouteFacts = {
  kind: ProviderKind;
  /** Names the gateway's one target. Empty, the default, means there is no such route. */
  setting: string;
  /** The service in compose.models.yaml, pinned by address in compose.yaml. */
  gateway: string;
  /**
   * The provider's own host, where it has just one. The target may then be a site's relay to it, because the
   * certificate is still checked against this name. Null where each customer has a host of their own: there
   * the target has to be that very host, and the route carries that host and no other.
   */
  host: string | null;
};

export const MODEL_ROUTES = [
  {
    kind: 'openai_hosted',
    setting: 'ENSEMUS_EGRESS_OPENAI_TARGET',
    gateway: 'egress-openai',
    host: 'api.openai.com',
  },
  {
    kind: 'anthropic_hosted',
    setting: 'ENSEMUS_EGRESS_ANTHROPIC_TARGET',
    gateway: 'egress-anthropic',
    host: 'api.anthropic.com',
  },
  {
    kind: 'gemini_hosted',
    setting: 'ENSEMUS_EGRESS_GEMINI_TARGET',
    gateway: 'egress-gemini',
    host: 'generativelanguage.googleapis.com',
  },
  {
    kind: 'azure_openai',
    setting: 'ENSEMUS_EGRESS_AZURE_OPENAI_TARGET',
    gateway: 'egress-azure-openai',
    host: null,
  },
  {
    kind: 'bedrock_hosted',
    setting: 'ENSEMUS_EGRESS_BEDROCK_TARGET',
    gateway: 'egress-bedrock',
    host: null,
  },
  {
    kind: 'cohere_hosted',
    setting: 'ENSEMUS_EGRESS_COHERE_TARGET',
    gateway: 'egress-cohere',
    host: 'api.cohere.com',
  },
  {
    kind: 'voyage_hosted',
    setting: 'ENSEMUS_EGRESS_VOYAGE_TARGET',
    gateway: 'egress-voyage',
    host: 'api.voyageai.com',
  },
  {
    kind: 'openai_compatible',
    setting: 'ENSEMUS_EGRESS_OPENAI_COMPATIBLE_TARGET',
    gateway: 'egress-openai-compatible',
    host: null,
  },
] as const satisfies readonly RouteFacts[];

/** Every gateway listens here (workers/workflow/src/egress-gateway.ts). */
export const MODEL_GATEWAY_PORT = 2525;

export type ModelRoute = {
  kind: ProviderKind;
  /** The host a request on this route is for, and the name its certificate has to carry. */
  host: string;
  gateway: { host: string; port: number };
};

const TARGET = /^([A-Za-z0-9](?:[A-Za-z0-9.-]{0,252})):(\d{1,5})$/;

/**
 * The routes an operator turned on. A target that is not one `host:port` stops the process, as it stops the
 * gateway itself, so a typo cannot look like a provider that is down.
 */
export function loadModelRoutes(
  env: Readonly<Record<string, string | undefined>> = process.env,
): readonly ModelRoute[] {
  return (MODEL_ROUTES as readonly RouteFacts[]).flatMap((route) => {
    const target = env[route.setting]?.trim();
    if (!target) return [];
    const match = TARGET.exec(target);
    const port = Number(match?.[2]);
    if (!match?.[1] || port < 1 || port > 65_535) throw new ConfigError(`Invalid ${route.setting}`);
    // The profile's address decides the port, and every such address is HTTPS on 443.
    if (route.host === null && port !== 443) throw new ConfigError(`Invalid ${route.setting}`);
    return [
      {
        kind: route.kind,
        host: route.host ?? match[1].toLowerCase(),
        gateway: { host: route.gateway, port: MODEL_GATEWAY_PORT },
      },
    ];
  });
}

/**
 * Whether a profile's address has a route. A model on a site's own network needs none, so this is only ever
 * asked about a provider on the internet.
 */
export function hasModelRoute(routes: readonly ModelRoute[], endpointUrl: string): boolean {
  try {
    const url = new URL(endpointUrl);
    return url.protocol === 'https:' && routes.some((route) => route.host === url.hostname);
  } catch {
    return false;
  }
}
