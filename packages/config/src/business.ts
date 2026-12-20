// EXP-02, ADR-033 D2: metadata about fixed operator routes; never a tenant-supplied address.
import type { BusinessConnectorType } from '@ensemus/domain/business-connector';
import { ConfigError } from './index';
const SETTINGS = {
  crm_http: 'ENSEMUS_EGRESS_GATEWAY_CRM',
  ticketing_http: 'ENSEMUS_EGRESS_GATEWAY_TICKETING',
  accounting_http: 'ENSEMUS_EGRESS_GATEWAY_ACCOUNTING',
  meeting_notes_http: 'ENSEMUS_EGRESS_GATEWAY_MEETING_NOTES',
  // ADR-029 D11: the one server whose tools an administrator reviews. One server for the whole installation
  // is another company's data in Cloud, so it is refused there as the others are.
  mcp_server: 'ENSEMUS_EGRESS_GATEWAY_MCP',
} as const satisfies Record<BusinessConnectorType | 'meeting_notes_http' | 'mcp_server', string>;
type AdapterRoute = keyof typeof SETTINGS;

/** The connected tool server's gateway and the one name its certificate must carry, or null if it has none. */
export function loadMcpServerRoute(
  env: Readonly<Record<string, string | undefined>> = process.env,
): { address: string; tlsName: string } | null {
  const address = loadBusinessConnectorRoutes(env).mcp_server;
  if (!address) return null;
  const tlsName = env.ENSEMUS_MCP_TLS_NAME?.trim().toLowerCase() ?? '';
  if (
    !/^(?=.{1,253}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/.test(tlsName)
  )
    throw new ConfigError('Set ENSEMUS_MCP_TLS_NAME to the name on the tool server certificate');
  return { address, tlsName };
}
export function loadBusinessConnectorRoutes(
  env: Readonly<Record<string, string | undefined>> = process.env,
): Partial<Record<AdapterRoute, string>> {
  const routes: Partial<Record<AdapterRoute, string>> = {};
  for (const [type, setting] of Object.entries(SETTINGS)) {
    const address = env[setting]?.trim();
    if (!address) continue;
    if (env.ENSEMUS_MODE === 'cloud')
      throw new ConfigError(
        'Business adapter routes require BYOM or Sovereign until tenant routing is qualified',
      );
    let url: URL;
    try {
      url = new URL(`tcp://${address}`);
    } catch {
      throw new ConfigError(`Invalid ${setting}`);
    }
    if (
      !url.hostname ||
      !url.port ||
      Number(url.port) < 1 ||
      Number(url.port) > 65535 ||
      url.username ||
      url.password ||
      url.pathname ||
      url.search ||
      url.hash
    )
      throw new ConfigError(`Invalid ${setting}`);
    routes[type as AdapterRoute] = address;
  }
  return routes;
}
