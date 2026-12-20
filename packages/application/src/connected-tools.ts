// The reviews behind a tool on a connected server (CONNECT-03, ADR-029 D11, ADR-038 D6). Three places decide by
// them: the agent gateway in its gate transaction, the connector worker before and after it reads, and M3's
// intent path when a change is proposed and again when it is sent. Each takes the caller's own transaction, so
// a review that is withdrawn, or a definition that changes, is seen by whatever commits after it. Nothing a
// server says about its tool is believed here: what it may do and what it may be sent are the administrator's.
import { createHash } from 'node:crypto';
import { connections, mcpTools, type Tx } from '@ensemus/database';
import {
  strongestClassification,
  type AiClassification,
  type AiReasonCode,
} from '@ensemus/domain/ai';
import {
  connectedToolId,
  parseConnectedToolId,
  type ConnectedToolKind,
} from '@ensemus/domain/connected-tools';
import { canonicalJson } from '@ensemus/domain/approval';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { AppError } from './errors';

export type ReviewedTool = {
  toolName: string;
  connectionId: string;
  definition: Record<string, unknown>;
  definitionSha256: string;
};

export type ReviewedToolResult =
  | ({ ok: true } & ReviewedTool)
  /** `auditAs` says more than the reason code can, for the audit row only. */
  | { ok: false; code: AiReasonCode; auditAs: string };

const refuse = (code: AiReasonCode, auditAs: string): ReviewedToolResult => ({
  ok: false,
  code,
  auditAs,
});

const SIDE_EFFECT: Record<ConnectedToolKind, string> = {
  read: 'read_only',
  change: 'external_write',
};

export type ReviewFacts = {
  toolName: string;
  connectionId: string;
  connectionState: string;
  connectorType: string;
  /** Null for the organization's own. A server is never connected for one person. */
  ownerMembershipId: string | null;
  status: string;
  sideEffectLevel: string | null;
  allowedClasses: readonly string[];
  definition: unknown;
  definitionSha256: string;
};

/**
 * Whether this review lets this call go. Pure, so each refusal is tested on its own. A missing row, another
 * organization's and a deleted one look the same.
 */
export function decideReviewedTool(
  facts: ReviewFacts | undefined,
  asked: { kind: ConnectedToolKind; dataClass: AiClassification },
): ReviewedToolResult {
  if (!facts || facts.connectorType !== 'mcp_server' || facts.ownerMembershipId !== null)
    return refuse('RESOURCE_NOT_PERMITTED', 'CONNECTED_TOOL_NOT_FOUND');
  if (facts.connectionState !== 'active')
    return refuse('RESOURCE_NOT_PERMITTED', 'CONNECTION_NOT_ACTIVE');
  // A changed definition goes back to waiting for review, so this also covers one changed since.
  if (facts.status !== 'approved')
    return refuse('RESOURCE_NOT_PERMITTED', 'CONNECTED_TOOL_NOT_APPROVED');
  let hash: string;
  try {
    hash = createHash('sha256').update(canonicalJson(facts.definition)).digest('hex');
  } catch {
    return refuse('RESOURCE_NOT_PERMITTED', 'CONNECTED_TOOL_NOT_APPROVED');
  }
  if (hash !== facts.definitionSha256 || typeof facts.definition !== 'object' || !facts.definition)
    return refuse('RESOURCE_NOT_PERMITTED', 'CONNECTED_TOOL_NOT_APPROVED');
  // It was granted as a tool that reads, say, and has since been reviewed as one that changes something.
  if (facts.sideEffectLevel !== SIDE_EFFECT[asked.kind])
    return refuse('RESOURCE_NOT_PERMITTED', 'CONNECTED_TOOL_CHANGED');
  // A model that writes the arguments has always been told something internal, so nothing it sends is less.
  const dataClass = strongestClassification('internal', asked.dataClass);
  if (dataClass === 'restricted' || !facts.allowedClasses.includes(dataClass))
    return refuse('CLASS_DENIED', 'CONNECTED_TOOL_CLASS_DENIED');
  return {
    ok: true,
    toolName: facts.toolName,
    connectionId: facts.connectionId,
    definition: facts.definition as Record<string, unknown>,
    definitionSha256: facts.definitionSha256,
  };
}

const reviewColumns = {
  id: mcpTools.id,
  toolName: mcpTools.toolName,
  connectionId: mcpTools.connectionId,
  connectionName: connections.displayName,
  connectionState: connections.state,
  connectorType: connections.connectorType,
  ownerMembershipId: connections.ownerMembershipId,
  status: mcpTools.status,
  sideEffectLevel: mcpTools.sideEffectLevel,
  allowedClasses: mcpTools.allowedClasses,
  definition: mcpTools.definition,
  definitionSha256: mcpTools.definitionSha256,
};

const withConnection = and(
  eq(connections.organizationId, mcpTools.organizationId),
  eq(connections.id, mcpTools.connectionId),
);

/** The review as it stands, share-locked with its connection, so withdrawing either waits or is seen. */
export async function readReviewedToolInTx(
  tx: Tx,
  input: { toolId: string; dataClass: AiClassification },
): Promise<ReviewedToolResult> {
  const asked = parseConnectedToolId(input.toolId);
  if (!asked) return refuse('TOOL_UNKNOWN', 'CONNECTED_TOOL_NOT_FOUND');
  const [row] = await tx
    .select(reviewColumns)
    .from(mcpTools)
    .innerJoin(connections, withConnection)
    .where(eq(mcpTools.id, asked.reviewId))
    .for('share');
  return decideReviewedTool(row, { kind: asked.kind, dataClass: input.dataClass });
}

/**
 * Every connected tool a definition names is one this organization has reviewed, as the kind it names, on an
 * active connection. Lint knows only the shape of the ID, so publishing asks this in its own transaction. The
 * gateway asks again at every call, because a review can be withdrawn the minute after.
 */
export async function assertReviewedToolsInTx(tx: Tx, toolIds: readonly string[]): Promise<void> {
  const asked = toolIds.filter((id) => parseConnectedToolId(id));
  if (asked.length === 0) return;
  const reviewed = new Set((await listReviewedToolsInTx(tx)).map(({ id }) => id));
  if (asked.some((id) => !reviewed.has(id))) throw new AppError('MCP_TOOL_NOT_APPROVED');
}

/** What a model is told about one it may use. Every word but the ID is the server's or an administrator's. */
export type OfferedConnectedTool = {
  id: string;
  kind: ConnectedToolKind;
  serverName: string;
  toolName: string;
  description: string | null;
  inputSchema: unknown;
};

const describe = (definition: Record<string, unknown>) =>
  typeof definition.description === 'string' ? definition.description : null;

/** Of the tools a version names, those this run could call now at this class. In the order of their IDs. */
export async function listOfferedConnectedTools(
  tx: Tx,
  toolIds: readonly string[],
  dataClass: AiClassification,
): Promise<readonly OfferedConnectedTool[]> {
  const asked = new Map(
    toolIds.flatMap((id) => {
      const parsed = parseConnectedToolId(id);
      return parsed ? [[parsed.reviewId, { id, kind: parsed.kind }] as const] : [];
    }),
  );
  if (asked.size === 0) return [];
  const rows = await tx
    .select(reviewColumns)
    .from(mcpTools)
    .innerJoin(connections, withConnection)
    .where(inArray(mcpTools.id, [...asked.keys()]))
    .orderBy(asc(mcpTools.id));
  return rows.flatMap((row) => {
    const { id, kind } = asked.get(row.id)!;
    const decided = decideReviewedTool(row, { kind, dataClass });
    return decided.ok
      ? [
          {
            id,
            kind,
            serverName: row.connectionName,
            toolName: decided.toolName,
            description: describe(decided.definition),
            inputSchema: decided.definition.inputSchema ?? {},
          },
        ]
      : [];
  });
}

/** Every reviewed tool an assistant could be given, for the studio's tool choice. */
export async function listReviewedToolsInTx(
  tx: Tx,
): Promise<
  readonly { id: string; kind: ConnectedToolKind; toolName: string; serverName: string }[]
> {
  const rows = await tx
    .select(reviewColumns)
    .from(mcpTools)
    .innerJoin(connections, withConnection)
    .where(and(eq(mcpTools.status, 'approved'), eq(connections.state, 'active')))
    .orderBy(asc(connections.displayName), asc(mcpTools.toolName))
    .limit(200);
  return rows.flatMap((row) => {
    const kind = row.sideEffectLevel === 'read_only' ? 'read' : 'change';
    // An assistant's work is internal at least, so a tool cleared for less could never be called.
    const usable = decideReviewedTool(row, {
      kind,
      dataClass: row.allowedClasses.includes('internal') ? 'internal' : 'confidential',
    });
    return usable.ok
      ? [
          {
            id: connectedToolId(kind, row.id),
            kind,
            toolName: row.toolName,
            serverName: row.connectionName,
          },
        ]
      : [];
  });
}
