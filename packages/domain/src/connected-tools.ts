// A tool on a connected server that an administrator reviewed (CONNECT-03, ADR-029 D11). Its server's own name
// for it never joins this product's tool list: an assistant is granted an exact ID made here, from the review's
// own ID and from what the administrator said the tool does. So the ID alone says whether it may only read, and
// a tool whose review later says something else no longer matches the ID that was granted. Plain data, no import.
import type { ConnectionRule } from './suite-tools';

export type ConnectedToolKind = 'read' | 'change';

const CONNECTED =
  /^mcp\.(read|change)\.t_([0-9a-f]{8})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{12})$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function connectedToolId(kind: ConnectedToolKind, reviewId: string): string {
  const id = reviewId.toLowerCase();
  if (!UUID.test(id)) throw new Error('CONNECTED_TOOL_ID_INVALID');
  return `mcp.${kind}.t_${id.replaceAll('-', '')}`;
}

export function parseConnectedToolId(
  toolId: string,
): { kind: ConnectedToolKind; reviewId: string } | null {
  const match = CONNECTED.exec(toolId);
  return match ? { kind: match[1] as ConnectedToolKind, reviewId: match.slice(2).join('-') } : null;
}

/** The most one answer from a server may put in front of the next turn. Larger is refused, never cut. */
export const CONNECTED_TOOL_MAX_OUTPUT_BYTES = 262_144;
/** The most a model may send one. The client holds the same limit again before it contacts the server. */
export const CONNECTED_TOOL_MAX_ARGUMENT_BYTES = 65_536;

/**
 * Only the organization's own connection, which an administrator made and reviewed. These servers have no
 * scopes and no synced permissions, and cannot be asked what became of a call, so a change that timed out is
 * left for a person to check and is never tried again.
 */
export const CONNECTED_TOOL_RULE: ConnectionRule = {
  connectorTypes: ['mcp_server'],
  bindings: { mcp_server: { scopes: [], reconcile: 'none', nativeIdempotency: false } },
  capability: null,
  owner: 'organization',
  resourceAccess: null,
  resourceArg: null,
  maxOutputBytes: CONNECTED_TOOL_MAX_OUTPUT_BYTES,
};
