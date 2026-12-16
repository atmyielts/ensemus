// Runtime contracts for company knowledge (ADR-029). The request and response shapes match
// docs/specifications/openapi.yaml, and a test keeps their enums the same.
import { z } from 'zod';
import { modelPurposeSchema } from './ai';
import { answerModelRequestBodySchema } from './knowledge-models';

const classificationSchema = z.enum(['public', 'internal', 'confidential', 'restricted']);

const uuid = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
  .transform((value) => value.toLowerCase());
const uuidList = (max: number) => z.array(uuid).max(max);

export const sourceGrantSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('membership'), membership_id: uuid }),
  z.strictObject({ kind: z.literal('team'), team_id: uuid }),
  z.strictObject({ kind: z.literal('organization') }),
]);
export type SourceGrantBody = z.infer<typeof sourceGrantSchema>;

/**
 * The metadata part of an upload. The bytes come as multipart, and the service checks the size and the
 * format from them, since a browser's label for a file is only a claim.
 */
export const addSourceSchema = z.strictObject({
  title: z.string().trim().min(1).max(512),
  classification: classificationSchema,
  grants: z.array(sourceGrantSchema).max(100),
});
export type AddSourceBody = z.infer<typeof addSourceSchema>;

export const setSourceGrantsSchema = z.strictObject({
  add: z.array(sourceGrantSchema).max(100),
  remove_grant_ids: uuidList(100),
});
export type SetSourceGrantsBody = z.infer<typeof setSourceGrantsSchema>;

export const raiseClassificationSchema = z.strictObject({ classification: classificationSchema });
export type RaiseClassificationBody = z.infer<typeof raiseClassificationSchema>;

export const closeSourceSchema = z.strictObject({ reason: z.string().trim().min(1).max(2000) });
export type CloseSourceBody = z.infer<typeof closeSourceSchema>;

export const knowledgeSearchSchema = z.strictObject({
  query: z.string().trim().min(1).max(4000),
  limit: z.int().min(1).max(50).optional(),
  allowed_source_ids: uuidList(200).optional(),
});
export type KnowledgeSearchBody = z.infer<typeof knowledgeSearchSchema>;

export const companySearchKindSchema = z.enum([
  'work_unit',
  'client',
  'project',
  'person',
  'team',
  'document',
  'record',
  'fact',
]);
export const companySearchQuerySchema = z.strictObject({
  q: z.string().trim().min(1).max(200),
  kinds: z.array(companySearchKindSchema).max(companySearchKindSchema.options.length).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const askQuestionSchema = z.strictObject({
  question: z.string().trim().min(1).max(4000),
  classification: classificationSchema.default('restricted'),
  model: answerModelRequestBodySchema.optional(),
});
export type AskQuestionBody = z.infer<typeof askQuestionSchema>;

const subjectRef = z
  .string()
  .regex(/^(client|project|membership|team|work_unit|knowledge_source):[0-9a-f-]{36}$/);

export const proposeFactSchema = z.strictObject({
  subject_ref: subjectRef,
  predicate: z.string().regex(/^[a-z][a-z0-9_.]{0,63}$/),
  claim: z.json(),
  evidence: z
    .array(
      z.strictObject({
        chunk_id: uuid,
        quote_start: z.int().min(0),
        quote_end: z.int().min(1),
      }),
    )
    .min(1)
    .max(20),
  valid_from: z.iso.datetime().optional(),
  valid_until: z.iso.datetime().optional(),
});
export type ProposeFactBody = z.infer<typeof proposeFactSchema>;

export const reviewFactSchema = z.strictObject({
  decision: z.enum(['verify', 'reject']),
  reason: z.string().trim().min(1).max(2000),
});
export type ReviewFactBody = z.infer<typeof reviewFactSchema>;

const graphNode = z.strictObject({
  type: z.enum(['client', 'project', 'membership', 'team', 'work_unit', 'knowledge_source']),
  id: uuid,
});

export const linkNodesSchema = z.strictObject({
  from: graphNode,
  relation: z.string().regex(/^[a-z][a-z0-9_]{0,63}$/),
  to: graphNode,
});
export type LinkNodesBody = z.infer<typeof linkNodesSchema>;

export const traverseGraphSchema = z.strictObject({
  from: graphNode,
  relations: z
    .array(z.string().regex(/^[a-z][a-z0-9_]{0,63}$/))
    .max(20)
    .optional(),
  depth: z.int().min(1).max(3).optional(),
  limit: z.int().min(1).max(200).optional(),
});
export type TraverseGraphBody = z.infer<typeof traverseGraphSchema>;

export const egressProposalSchema = z.strictObject({
  destination: z.enum([
    'ensemus_cloud_managed_model',
    'customer_byom_public_api',
    'customer_private_inference',
  ]),
  destination_host: z.string().regex(/^[a-z0-9.-]{1,253}$/),
  billing_owner: z.enum(['customer', 'ensemus']),
  retention_basis: z.enum(['unreviewed', 'contract_recorded', 'self_hosted']),
  region: z.string().max(64).nullable(),
  contract_ref: z.string().max(128).nullable(),
  allowed_classes: z.array(classificationSchema).max(4),
  purposes: z.array(modelPurposeSchema).min(1).max(8),
});
export type EgressProposalBody = z.infer<typeof egressProposalSchema>;

export const reviewMcpToolSchema = z.discriminatedUnion('decision', [
  z.strictObject({
    decision: z.literal('approve'),
    side_effect_level: z.enum(['read_only', 'external_write']),
    allowed_classes: z.array(z.enum(['public', 'internal', 'confidential'])).max(3),
  }),
  z.strictObject({ decision: z.literal('reject') }),
]);
export type ReviewMcpToolBody = z.infer<typeof reviewMcpToolSchema>;

export const decideArtifactSchema = z
  .strictObject({
    artifact_sha256: z.string().regex(/^[0-9a-f]{64}$/),
    objective_sha256: z
      .string()
      .regex(/^[0-9a-f]{64}$/)
      .optional(),
    citations_sha256: z
      .string()
      .regex(/^[0-9a-f]{64}$/)
      .optional(),
    verdict: z.enum(['accepted', 'rejected']),
    reason: z.string().trim().min(1).max(2000).optional(),
  })
  .superRefine((value, context) => {
    if (value.verdict === 'accepted')
      for (const key of ['objective_sha256', 'citations_sha256'] as const)
        if (!value[key])
          context.addIssue({ code: 'custom', path: [key], message: 'Required for acceptance' });
    if (value.verdict === 'rejected' && !value.reason)
      context.addIssue({ code: 'custom', path: ['reason'], message: 'Required for rejection' });
  });
export type DecideArtifactBody = z.infer<typeof decideArtifactSchema>;

export const CLIENT_BRIEF_SCHEMA_REF = 'schemas/client-brief.schema.json';
export const clientBriefResultSchema = z.strictObject({
  artifact_id: uuid,
  summary: z.string().trim().min(1).max(4000),
  open_questions: z.array(z.string().trim().min(1).max(1000)).max(50),
});

export const startClientOnboardingSchema = z.strictObject({
  deal_ref: z.string().trim().min(1).max(128),
  client_name: z.string().trim().min(1).max(200),
  project_name: z.string().trim().min(1).max(200),
  owner_membership_id: uuid,
  reviewer_membership_id: uuid,
  email_connection_id: uuid,
  contact_email: z.email().max(254),
});
export type StartClientOnboardingBody = z.infer<typeof startClientOnboardingSchema>;

/** Settings for Google Workspace and Microsoft 365. Neither can name a host. */
export const driveConnectorConfigSchema = z.strictObject({
  // These go in a path. All dots would be a way out of it, even percent-encoded around them.
  drive_ids: z.array(z.string().regex(/^(?!\.+$)[A-Za-z0-9_!.-]{1,256}$/)).max(50),
});
export type DriveConnectorConfig = z.infer<typeof driveConnectorConfigSchema>;

/** An MCP connection. The server is the operator's one target, and this is only a path on it. */
// Not `//`, which a URL parser reads as a host, and no `..`, which climbs out of the path.
const mcpPath = z.string().regex(/^\/(?!\/)(?!.*\.\.)[A-Za-z0-9/_.-]{0,255}$/);
export const mcpConnectorConfigSchema = z.strictObject({ endpoint_path: mcpPath });
/** The same, as a person adds it: a connection's settings may hold no key that reads like an address. */
export const mcpConnectionSettingsSchema = z.strictObject({ path: mcpPath });
export type McpConnectorConfig = z.infer<typeof mcpConnectorConfigSchema>;

/** Microsoft's directory, or absent for Google. Goes in a path, so it is held to this shape. */
const credentialTenant = z
  .string()
  .regex(/^(?!\.+$)[A-Za-z0-9.-]{1,128}$/)
  .optional();

/** A customer's own app (ADR-038 D2): its client ID and secret are sealed with the token. */
export const customerOauthCredentialSchema = z.strictObject({
  client_id: z.string().min(1).max(512),
  client_secret: z.string().min(1).max(2048),
  refresh_token: z.string().min(1).max(4096),
  tenant: credentialTenant,
});

/**
 * The operator's app (ADR-038 D2). Its secret lives only in the connector worker's configuration and
 * never in a tenant's row, so the credential names the app and holds nothing of it.
 */
export const platformOauthCredentialSchema = z.strictObject({
  client: z.literal('platform'),
  refresh_token: z.string().min(1).max(4096),
  tenant: credentialTenant,
});

/**
 * What a sealed OAuth credential holds, inside a lease only. Never crosses a process in the clear. Both
 * shapes are strict, so no credential can be read as the other.
 */
export const oauthCredentialSchema = z.union([
  customerOauthCredentialSchema,
  platformOauthCredentialSchema,
]);
export type OauthCredential = z.infer<typeof oauthCredentialSchema>;
