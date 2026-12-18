// One line of an organization archive, for each kind of record (COMM-05, ADR-030 D7). Export writes these
// and import reads them, and both go through these schemas, which is how the two slices agree. They are
// strict, so a new column reaches an archive only by a change here, and a credential has no field to sit in.
//
// There is no organization ID anywhere in a record. An archive cannot name a tenant, so a malicious one has
// nothing to aim with, and row-level security would refuse it anyway. Classification stops at confidential,
// because `standard` scope leaves restricted work out at both ends (ADR-030 D10).
import { z } from 'zod';
import { objectFieldSchema, objectRelationSchema } from './custom-objects';
import { agentDraftAnswersSchema, processGraphSchema } from './studio';
import { residencyScopeSchema } from './tenancy';

const EXPORT_SECTIONS = [
  'organizations',
  'people',
  'clients',
  'projects',
  'work',
  'relations',
  'artifacts',
  'history',
  'connections',
  'tombstones',
  'audit-redacted',
  'knowledge',
  'agents',
  'skills',
  'policy',
  'custom-objects',
] as const;

const FEDERATION_PROFILE = 'ensemus.m3-m7-federation/4';
const SKILL_METADATA_PORTABILITY_VERSION = 'ensemus.skill-metadata/5';
const MARKETPLACE_PUBLISHER_PORTABILITY_VERSION = 'ensemus.marketplace-publisher/6';
const MEETING_CONFIGURATION_PORTABILITY_VERSION = 'ensemus.meeting-config/7';
const MEETING_HISTORY_PORTABILITY_VERSION = 'ensemus.meeting-history/8';
const BUSINESS_RECORD_PORTABILITY_VERSION = 'ensemus.business-records/9';
const SKILL_UPLOAD_CLEANUP_PORTABILITY_VERSION = 'ensemus.skill-upload-cleanup/10';
const RESIDENCY_PORTABILITY_VERSION = 'ensemus.residency/11';
const SKILL_BUNDLE_PORTABILITY_VERSION = 'ensemus.skill-bundles/12';
const SANDBOX_HISTORY_PORTABILITY_VERSION = 'ensemus.sandbox-history/13';
const MARKETPLACE_HISTORY_PORTABILITY_VERSION = 'ensemus.marketplace-history/14';
/**
 * How many tables a manifest may name, read before anything else in an archive. They are size bounds only:
 * each archive's inventory must also match its own profile's list entry for entry (matchesPortabilityInventory).
 * Raised with room as tables are added (288 and 256 before 0862-0865, 320 and 288 before 0900-0912); a unit
 * test fails once any profile outgrows them, so this is seen before an export refuses.
 */
export const MANIFEST_INVENTORY_MAX = 352;
/** The same, for the profiles that do not carry meeting history. */
export const PROFILE_INVENTORY_MAX = 320;
const carriesSandboxHistory = (version: unknown) =>
  version === SANDBOX_HISTORY_PORTABILITY_VERSION ||
  version === MARKETPLACE_HISTORY_PORTABILITY_VERSION;
const carriesSkillBundleOriginals = (version: unknown) =>
  version === SKILL_BUNDLE_PORTABILITY_VERSION || carriesSandboxHistory(version);
const carriesResidency = (version: unknown) =>
  version === RESIDENCY_PORTABILITY_VERSION || carriesSkillBundleOriginals(version);
const carriesUploadCleanup = (version: unknown) =>
  version === SKILL_UPLOAD_CLEANUP_PORTABILITY_VERSION || carriesResidency(version);
const carriesBusinessReferences = (version: unknown) =>
  version === BUSINESS_RECORD_PORTABILITY_VERSION || carriesUploadCleanup(version);
const carriesMeetingHistory = (version: unknown) =>
  version === MEETING_HISTORY_PORTABILITY_VERSION || carriesBusinessReferences(version);
const carriesMeetingConfiguration = (version: unknown) =>
  version === MEETING_CONFIGURATION_PORTABILITY_VERSION || carriesMeetingHistory(version);
const carriesPublisherHistory = (version: unknown) =>
  version === MARKETPLACE_PUBLISHER_PORTABILITY_VERSION || carriesMeetingConfiguration(version);
const carriesPortableSkillMetadata = (version: unknown) =>
  version === SKILL_METADATA_PORTABILITY_VERSION || carriesPublisherHistory(version);
const isJoinedInventory = (value: string) =>
  value === 'ensemus.m3-m7/3' ||
  value === FEDERATION_PROFILE ||
  carriesPortableSkillMetadata(value);

const id = z.uuid().refine((value) => value === value.toLowerCase());
const moment = z.iso.datetime({ offset: true });
const text = z.string().max(10_000);
const longText = z.string().max(200_000);
const shortText = z.string().trim().min(1).max(300);
const sha256 = z.string().regex(/^[0-9a-f]{64}$/);
const classification = z.enum(['public', 'internal', 'confidential']);

export const organizationRecordSchema = z.strictObject({
  kind: z.literal('organization'),
  name: shortText,
  commercial_mode: z.enum(['cloud', 'byom', 'sovereign']),
  created_at: moment,
});

/** Someone at the source. Their password, sessions and accounts are never in an archive. */
export const personRecordSchema = z.strictObject({
  kind: z.literal('person'),
  membership_id: id,
  display_name: shortText,
  email: z.email().max(254),
  role: z.enum(['owner', 'admin', 'member']),
  status: z.enum(['invited', 'active', 'disabled']),
  /** Who they reported to. An import keeps it here only: someone sets managers again once people have joined. */
  manager_membership_id: id.optional(),
  created_at: moment,
});

export const teamRecordSchema = z.strictObject({
  kind: z.literal('team'),
  id,
  parent_id: id.nullable(),
  name: shortText,
  created_at: moment,
});

export const teamMembershipRecordSchema = z.strictObject({
  kind: z.literal('team_membership'),
  team_id: id,
  membership_id: id,
});

export const clientRecordSchema = z.strictObject({
  kind: z.literal('client'),
  id,
  display_name: shortText,
  classification,
  /** Present only on one that was put away, so it comes back put away. */
  archived_at: moment.optional(),
  created_at: moment,
});

export const projectRecordSchema = z.strictObject({
  kind: z.literal('project'),
  id,
  client_id: id.nullable(),
  name: shortText,
  archived_at: moment.optional(),
  created_at: moment,
});

/** The Work Unit as it stood. Which run held it is left out, because no run here does. */
export const workUnitRecordSchema = z.strictObject({
  kind: z.literal('work_unit'),
  id,
  project_id: id.nullable(),
  parent_id: id.nullable(),
  owner_membership_id: id,
  created_by_membership_id: id.nullable(),
  title: shortText,
  objective: longText.nullable(),
  status: z.enum([
    'queued',
    'ready',
    'running',
    'blocked',
    'awaiting_approval',
    'verifying',
    'completed',
    'failed',
    'cancelled',
  ]),
  completion_criteria: z.json(),
  execution_plan: text.nullable(),
  classification,
  due_at: moment.nullable(),
  created_at: moment,
  updated_at: moment,
});

export const workDependencyRecordSchema = z.strictObject({
  kind: z.literal('work_dependency'),
  prerequisite_id: id,
  dependent_id: id,
});

export const workAssignmentRecordSchema = z.strictObject({
  kind: z.literal('work_assignment'),
  work_unit_id: id,
  membership_id: id,
  responsibility: z.enum(['contributor', 'reviewer']),
  actor_type: z.enum(['human', 'agent']),
});

/** A file's facts. Its bytes are their own part, at `artifactPartPath(id)`, with this hash to check. */
export const artifactRecordSchema = z.strictObject({
  kind: z.literal('artifact'),
  id,
  name: shortText,
  sha256,
  mime_type: z.string().min(1).max(255),
  size_bytes: z.int().min(0),
  classification,
  created_by_membership_id: id.nullable(),
  created_at: moment,
});

export const workArtifactRecordSchema = z.strictObject({
  kind: z.literal('work_artifact'),
  work_unit_id: id,
  artifact_id: id,
});

/** What the deleted things were, so an import can keep them deleted. IDs, a type and a time, like the ledger. */
export const tombstoneRecordSchema = z.strictObject({
  kind: z.literal('tombstone'),
  target_type: z.string().regex(/^[a-z_]+$/),
  target_id: id,
  deleted_at: moment,
});

/**
 * A connection's identity. No credential, no secret ID and no signing secret. It comes back disabled, and
 * someone authorized binds a new credential (docs/07-commercial/03-data-portability-and-exit.md section 3).
 */
export const connectionRecordSchema = z.strictObject({
  kind: z.literal('connection'),
  id,
  connector_type: z.string().regex(/^[a-z][a-z0-9_]{1,63}$/),
  display_name: shortText,
  granted_scopes: z.array(z.string().max(200)).max(200),
  created_at: moment,
});

/** Kept read-only on import, and never made live (ADR-030 D9). */
export const historyRecordSchema = z.strictObject({
  kind: z.literal('history'),
  record_type: z.enum([
    'approval',
    'approval_decision',
    'work_transition',
    'work_comment',
    'external_action',
    'external_action_receipt',
    'audit_event',
  ]),
  source_id: id,
  work_unit_id: id.nullable(),
  occurred_at: moment,
  record: z.json(),
});

export const coreRecordSchema = z.discriminatedUnion('kind', [
  organizationRecordSchema,
  personRecordSchema,
  teamRecordSchema,
  teamMembershipRecordSchema,
  clientRecordSchema,
  projectRecordSchema,
  workUnitRecordSchema,
  workDependencyRecordSchema,
  workAssignmentRecordSchema,
  artifactRecordSchema,
  workArtifactRecordSchema,
  tombstoneRecordSchema,
  connectionRecordSchema,
  historyRecordSchema,
]);
export type CoreRecord = z.infer<typeof coreRecordSchema>;

// Authority-bearing records travel as definitions needing review, never as live publications,
// approvals, provider grants or verified facts. No whole database row or arbitrary config is accepted.
const definitionBase = { id, created_at: moment };
const ref = z
  .string()
  .regex(/^(client|project|membership|team|work_unit|knowledge_source):[0-9a-f-]{36}$/);
const spec = z.strictObject({
  api_version: z.literal('ensemus.ai/v1'),
  id: z.string().regex(/^[a-z][a-z0-9-]{2,80}$/),
  version: z.int().min(1),
  objective: z.string().min(10).max(1000),
  instructions: z.string().min(1).max(8000),
  model: z.strictObject({
    required_capabilities: z
      .array(z.enum(['text', 'tools', 'structured_output', 'vision', 'long_context']))
      .min(1),
    quality_tier: z.enum(['economy', 'balanced', 'high']),
    fallback: z.enum(['approved_profiles_only', 'disabled']),
  }),
  context: z.strictObject({
    allowed_scopes: z.array(z.string().max(300)).max(100),
    memory_write_policy: z.enum(['none', 'propose_only']),
    max_input_tokens: z.int().min(128).optional(),
  }),
  // Skill version IDs from the source organization. An import is a definition to review, and publishing
  // it checks each skill here, so one that does not exist in this organization is refused then.
  skills: z.array(z.uuid()).max(5).optional(),
  tools: z.strictObject({
    allow: z.array(z.string().max(200)).max(100),
    deny: z.array(z.string().max(200)).max(100).optional(),
  }),
  execution: z.strictObject({
    max_model_turns: z.int().min(1).max(100),
    max_tool_calls: z.int().min(0).max(500),
    max_total_tokens: z.int().min(1),
    max_cost_usd: z.string().regex(/^\d{1,9}(\.\d{1,6})?$/),
    timeout_seconds: z.int().min(1),
    max_delegation_depth: z.int().min(0).max(5),
  }),
  output: z.strictObject({ schema_ref: text, verification: z.array(text).max(100) }),
  evaluation: z.strictObject({ suite_ref: text, min_pass_rate: z.number().min(0).max(1) }),
});
export const M7_PORTABLE_RECORD_KINDS = [
  'studio_agent_draft',
  'studio_process_draft',
  'process_spec',
  'pack_installation',
  'pack_item',
  'security_settings',
  'custom_object_type',
  'custom_object_version',
  'custom_object_record',
  'custom_object_relation',
] as const;
const pinnedObjectShape = {
  type_slug: z.string().regex(/^[a-z][a-z0-9_]{1,63}$/),
  fields: z.array(objectFieldSchema).max(64),
  relations: z.array(objectRelationSchema).max(16),
  schema_sha256: sha256,
};
const compiledProcessSpec = z.strictObject({
  schemaVersion: z.literal(1),
  classification,
  steps: z
    .array(
      z.strictObject({
        key: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/),
        kind: z.enum([
          'work_item',
          'agent_task',
          'human_approval',
          'external_action',
          'evidence_check',
        ]),
        after: z.array(z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/)).max(64),
        labelCode: z.string().max(120).nullable(),
        label: z.string().max(120),
        agentDefinitionId: id.optional(),
        toolId: z
          .string()
          .regex(/^[a-z][a-z0-9_.-]{1,63}$/)
          .optional(),
        approverRole: z.enum(['process_owner', 'starter_manager', 'named_reviewer']).optional(),
        evidence: z.enum(['artifact_attached', 'external_receipt', 'reviewer_approved']).optional(),
      }),
    )
    .max(64),
});
const m7PortableRecords = [
  z.strictObject({
    kind: z.literal('studio_agent_draft'),
    ...definitionBase,
    name: z.string().min(1).max(120),
    owner_membership_id: id,
    classification,
    answers: agentDraftAnswersSchema,
    spec_sha256: sha256.nullable(),
    version: z.int().min(1),
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('studio_process_draft'),
    ...definitionBase,
    name: z.string().min(1).max(120),
    owner_membership_id: id,
    classification,
    graph: processGraphSchema,
    spec_sha256: sha256.nullable(),
    version: z.int().min(1),
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('process_spec'),
    ...definitionBase,
    process_key: z.string().regex(/^[a-z][a-z0-9_.-]{1,63}$/),
    version_number: z.int().min(1),
    name: z.string().min(1).max(120),
    classification,
    spec: compiledProcessSpec,
    spec_sha256: sha256,
    source: z.enum(['graph', 'bundled', 'pack']),
    source_ref: z.string().max(300).nullable(),
  }),
  z.strictObject({
    kind: z.literal('pack_installation'),
    ...definitionBase,
    pack_key: z.string().regex(/^[a-z][a-z0-9_.-]{1,63}$/),
    pack_version: z.string().min(1).max(64),
    manifest_sha256: sha256,
  }),
  z.strictObject({
    kind: z.literal('pack_item'),
    ...definitionBase,
    installation_id: id,
    item_kind: z.enum(['object_type', 'agent_draft', 'process_draft', 'process_spec']),
    item_key: shortText,
    item_id: id,
  }),
  z.strictObject({
    kind: z.literal('security_settings'),
    ...definitionBase,
    classification: z.literal('confidential'),
    mfa_for_administration: z.boolean(),
    mfa_max_age_seconds: z.int().min(60).max(3600),
    sso_enforcement: z.enum(['optional', 'required']),
  }),
  z.strictObject({
    kind: z.literal('custom_object_type'),
    ...definitionBase,
    slug: z.string().regex(/^[a-z][a-z0-9_]{1,63}$/),
    display_name: z.string().min(1).max(120),
    classification,
    current_version_number: z.int().min(1),
  }),
  z.strictObject({
    kind: z.literal('custom_object_version'),
    ...definitionBase,
    type_id: id,
    version_number: z.int().min(1),
    classification,
    ...pinnedObjectShape,
  }),
  z.strictObject({
    kind: z.literal('custom_object_record'),
    ...definitionBase,
    type_id: id,
    type_version_number: z.int().min(1),
    display_name: z.string().min(1).max(120),
    classification,
    type_classification: classification,
    owner_membership_id: id,
    version: z.int().min(1),
    updated_at: moment,
    ...pinnedObjectShape,
    attributes: z.record(
      z.string().regex(/^[a-z][a-z0-9_]{0,62}$/),
      z.union([z.string().max(50_000), z.number().finite(), z.boolean(), z.null()]),
    ),
  }),
  z.strictObject({
    kind: z.literal('custom_object_relation'),
    ...definitionBase,
    relation_key: z.string().regex(/^[a-z][a-z0-9_]{0,62}$/),
    from_record_id: id,
    to_record_id: id,
    classification,
  }),
] as const;
export const SKILL_METADATA_RECORD_KINDS = [
  'skill_package_metadata',
  'skill_signer_metadata',
  'marketplace_failed_installation',
] as const;

export const MEETING_CONFIGURATION_RECORD_KINDS = [
  'meeting_settings_history',
  'meeting_provider_approval_history',
] as const;
export const MEETING_HISTORY_RECORD_KINDS = [
  'meeting_purge_history',
  'meeting_participant_history',
  'meeting_consent_history',
  'meeting_note_purge_history',
  'meeting_summary_purge_history',
  'meeting_proposal_history',
  'meeting_derivation_history',
  'meeting_import_history',
] as const;
const meetingReference = z
  .string()
  .min(1)
  .max(400)
  .refine((value) => [...value].length <= 200);

const BUSINESS_RECORD_KINDS = [
  'business_record_reference',
  'business_record_action_reference',
] as const;

const marketplaceHistorySemver = z
  .string()
  .max(120)
  .regex(/^[0-9]+\.[0-9]+\.[0-9]+$/);
const marketplaceHistoryName = z.string().min(1).max(120);
const marketplaceHistoryKinds = [
  'marketplace_submission_history',
  'marketplace_listing_history',
  'marketplace_review_history',
  'marketplace_installation_history',
] as const;

export const extensionRecordSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('marketplace_submission_history'),
    id,
    publisher_id: id,
    package_id: id,
    skill_version_id: id,
    name: marketplaceHistoryName,
    semver: marketplaceHistorySemver,
    state: z.enum(['submitted', 'in_review', 'approved', 'rejected', 'withdrawn']),
    created_at: moment,
    decided_at: moment.nullable(),
    delist_requested_at: moment.nullable(),
  }),
  z
    .strictObject({
      kind: z.literal('marketplace_listing_history'),
      id,
      publisher_id: id,
      submission_id: id,
      review_id: id,
      display_name: z.string().min(1).max(120),
      summary: z.string().min(1).max(500),
      semver: marketplaceHistorySemver,
      state: z.enum(['listed', 'delisted']),
      delist_mode: z.enum(['stop_new', 'revoke']).nullable(),
      delist_code: z
        .enum(['PUBLISHER_REQUEST', 'SECURITY_ISSUE', 'LICENSE_ISSUE', 'POLICY_VIOLATION'])
        .nullable(),
      listed_at: moment,
      delisted_at: moment.nullable(),
    })
    .refine((r) =>
      r.state === 'delisted'
        ? r.delist_mode !== null && r.delist_code !== null && r.delisted_at !== null
        : r.delist_mode === null && r.delist_code === null && r.delisted_at === null,
    ),
  z.strictObject({
    kind: z.literal('marketplace_review_history'),
    id,
    submission_id: id,
    verdict: z.enum(['approved', 'rejected']),
    finding_codes: z
      .array(
        z.enum([
          'SIGNATURE_PROBLEM',
          'LICENSE_PROBLEM',
          'DEPENDENCY_PROBLEM',
          'EXCESSIVE_TOOLS',
          'EXCESSIVE_DATA_ACCESS',
          'HARMFUL_INSTRUCTIONS',
          'HARMFUL_CODE',
          'INADEQUATE_TESTS',
          'MISLEADING_DESCRIPTION',
        ]),
      )
      .max(9),
    decided_at: moment,
    recorded_at: moment,
  }),
  z
    .strictObject({
      kind: z.literal('marketplace_installation_history'),
      id,
      listing_id: id,
      requested_by_membership_id: id,
      state: z.enum(['installed', 'removed', 'failed']),
      failure_code: z
        .enum([
          'LISTING_NOT_AVAILABLE',
          'ATTESTATION_INVALID',
          'SIGNATURE_INVALID',
          'BUNDLE_HASH_MISMATCH',
          'BUNDLE_UNAVAILABLE',
          'NAME_TAKEN',
          'VERIFICATION_REJECTED',
          'INSTALL_ERROR',
        ])
        .nullable(),
      package_id: id.nullable(),
      skill_version_id: id.nullable(),
      package_name: marketplaceHistoryName.nullable(),
      semver: marketplaceHistorySemver.nullable(),
      created_at: moment,
      updated_at: moment,
      removed_at: moment.nullable(),
    })
    .refine(
      (r) =>
        (r.state === 'failed') === (r.failure_code !== null) &&
        (r.package_id !== null) === (r.skill_version_id !== null) &&
        (r.state === 'failed' ||
          (r.package_id !== null && r.package_name !== null && r.semver !== null)) &&
        (r.state === 'removed') === (r.removed_at !== null),
    ),
  z.strictObject({
    kind: z.literal('sandbox_run_receipt'),
    id,
    skill_version_id: id,
    purpose: z.enum(['operator_test', 'skill_test']),
    status: z.enum([
      'succeeded',
      'failed',
      'timed_out',
      'memory_exceeded',
      'output_exceeded',
      'denied',
      'cancelled',
      'runner_unavailable',
    ]),
    attempts: z.int().min(0).max(3),
    created_at: moment,
    finished_at: moment,
  }),
  z.strictObject({
    kind: z.literal('skill_bundle_version'),
    id,
    package_id: id,
    uploaded_by_membership_id: id,
    state: z.enum(['verified', 'published', 'yanked']),
    semver: z
      .string()
      .max(120)
      .regex(/^[0-9]+\.[0-9]+\.[0-9]+$/),
    bundle_sha256: sha256,
    size_bytes: z.int().min(1).max(8_388_608),
    uploaded_at: moment,
    updated_at: moment,
  }),
  z
    .strictObject({
      kind: z.literal('skill_test_history'),
      id,
      skill_version_id: id,
      mode: z.enum(['contract', 'sandbox']),
      outcome: z.enum(['passed', 'failed', 'error']),
      fixtures_total: z.int().min(1).max(50),
      fixtures_passed: z.int().min(0).max(50),
      first_failed_fixture: z.int().min(0).max(49).nullable(),
      started_at: moment,
      finished_at: moment,
    })
    .refine(
      (record) =>
        record.fixtures_passed <= record.fixtures_total &&
        (record.outcome !== 'passed' || record.fixtures_passed === record.fixtures_total) &&
        (record.first_failed_fixture === null ||
          record.first_failed_fixture < record.fixtures_total),
    ),
  z.strictObject({
    kind: z.literal('residency_requirement'),
    id,
    scope: residencyScopeSchema,
    region: z.string().regex(/^[a-z][a-z0-9-]{1,31}$/),
    version: z.string().regex(/^[1-9][0-9]{0,18}$/),
    set_by_membership_id: id,
    created_at: moment,
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('skill_upload_cleanup_history'),
    id,
    package_id: id,
    membership_id: id,
    created_at: moment,
    absent_at: moment,
  }),
  z.strictObject({
    kind: z.literal('business_record_reference'),
    id,
    connection_id: id,
    resource_id: id,
    stream: z.string().regex(/^[a-z0-9_.-]{1,64}$/),
    classification,
    first_seen_at: moment,
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('business_record_action_reference'),
    id,
    business_record_id: id,
    created_at: moment,
  }),
  z.strictObject({
    kind: z.literal('meeting_purge_history'),
    id,
    organizer_membership_id: id,
    classification,
    source_kind: z.enum(['manual', 'connector']),
    occurred_at: moment,
    created_at: moment,
    purged_at: moment,
  }),
  z
    .strictObject({
      kind: z.literal('meeting_participant_history'),
      id,
      meeting_id: id,
      classification,
      member_id: id.nullable(),
      participant_kind: z.enum(['member', 'external']),
      created_at: moment,
    })
    .refine((record) => (record.participant_kind === 'member') === (record.member_id !== null)),
  z.strictObject({
    kind: z.literal('meeting_consent_history'),
    id,
    meeting_id: id,
    classification,
    participant_id: id,
    decision: z.enum(['granted', 'declined', 'withdrawn']),
    basis: z.enum(['self', 'attested']),
    notice_ref: meetingReference,
    recorded_by_membership_id: id,
    recorded_at: moment,
    position: z.string().regex(/^[1-9][0-9]{0,18}$/),
  }),
  z.strictObject({
    kind: z.literal('meeting_note_purge_history'),
    id,
    meeting_id: id,
    classification,
    version: z.int().min(1),
    source_kind: z.enum(['manual', 'connector']),
    source_approval_id: id.nullable(),
    imported_by_membership_id: id.nullable(),
    created_at: moment,
    purged_at: moment,
  }),
  z.strictObject({
    kind: z.literal('meeting_summary_purge_history'),
    id,
    meeting_id: id,
    classification,
    run_id: id,
    created_at: moment,
    purged_at: moment,
  }),
  z.strictObject({
    kind: z.literal('meeting_proposal_history'),
    id,
    meeting_id: id,
    classification,
    run_id: id,
    ordinal: z.int().min(1).max(100),
    proposal_kind: z.enum(['decision', 'work']),
    status: z.enum(['accepted', 'rejected', 'withdrawn']),
    decided_by_membership_id: id.nullable(),
    decided_at: moment.nullable(),
    created_at: moment,
    purged_at: moment,
  }),
  z.strictObject({
    kind: z.literal('meeting_derivation_history'),
    id,
    meeting_id: id,
    classification,
    notes_id: id,
    provider_approval_id: id,
    purpose: z.enum(['summarize', 'extract_items']),
    status: z.enum(['completed', 'failed', 'refused', 'cancelled']),
    requested_by_membership_id: id,
    created_at: moment,
    finished_at: moment.nullable(),
  }),
  z.strictObject({
    kind: z.literal('meeting_import_history'),
    id,
    meeting_id: id,
    classification,
    source_approval_id: id,
    status: z.enum(['completed', 'failed', 'refused']),
    requested_by_membership_id: id,
    created_at: moment,
    finished_at: moment.nullable(),
  }),
  z
    .strictObject({
      kind: z.literal('meeting_settings_history'),
      id,
      enabled: z.boolean(),
      notice_ref: meetingReference.nullable(),
      version: z.string().regex(/^[1-9][0-9]{0,18}$/),
      updated_by_membership_id: id,
      updated_at: moment,
    })
    .refine((record) => !record.enabled || record.notice_ref !== null),
  z
    .strictObject({
      kind: z.literal('meeting_provider_approval_history'),
      id,
      provider_kind: z.enum(['model', 'source']),
      target_ref: z
        .string()
        .regex(/^(model_profile|connection):[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/),
      purposes: z
        .array(z.enum(['summarize', 'extract_items', 'import_notes']))
        .min(1)
        .max(2),
      max_classification: classification,
      terms_ref: meetingReference,
      approved_by_membership_id: id,
      approved_at: moment,
      expires_at: moment,
      revoked_at: moment.nullable(),
      revoked_by_membership_id: id.nullable(),
    })
    .refine((record) => {
      if ((record.revoked_at === null) !== (record.revoked_by_membership_id === null)) return false;
      return record.provider_kind === 'model'
        ? record.target_ref.startsWith('model_profile:') &&
            record.purposes.every((purpose) => purpose !== 'import_notes')
        : record.target_ref.startsWith('connection:') &&
            record.purposes.length === 1 &&
            record.purposes[0] === 'import_notes';
    }),
  z.strictObject({
    kind: z.literal('marketplace_publisher_history'),
    id,
    display_name: z
      .string()
      .min(1)
      .max(240)
      .refine((name) => Array.from(name).length <= 120),
    state: z.enum(['active', 'suspended']),
    version: z.string().regex(/^[1-9][0-9]{0,18}$/),
    created_at: moment,
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('skill_package_metadata'),
    id,
    name: z.string().regex(/^[a-z][a-z0-9-]{1,63}$/),
    display_name: z.string().min(1).max(120),
    classification,
    state: z.enum(['active', 'disabled']),
    owner_membership_id: id.nullable(),
    version: z.int().min(1),
    created_at: moment,
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('skill_signer_metadata'),
    id,
    display_name: z.string().min(1).max(120),
    key_id: sha256,
    public_key_hex: sha256,
    state: z.enum(['active', 'revoked']),
    created_at: moment,
    revoked_at: moment.nullable(),
  }),
  z.strictObject({
    kind: z.literal('marketplace_failed_installation'),
    id,
    listing_id: id,
    requested_by_membership_id: id,
    failure_code: z.enum([
      'LISTING_NOT_AVAILABLE',
      'ATTESTATION_INVALID',
      'SIGNATURE_INVALID',
      'BUNDLE_HASH_MISMATCH',
      'BUNDLE_UNAVAILABLE',
      'NAME_TAKEN',
      'VERIFICATION_REJECTED',
      'INSTALL_ERROR',
    ]),
    state: z.literal('failed'),
    created_at: moment,
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('service_identity'),
    ...definitionBase,
    owner_membership_id: id,
    purpose: shortText,
  }),
  z.strictObject({
    kind: z.literal('agent_definition'),
    ...definitionBase,
    slug: z.string().regex(/^[a-z][a-z0-9-]{2,80}$/),
    name: z.string().min(1).max(120),
    owner_membership_id: id,
    service_identity_id: id,
  }),
  z.strictObject({
    kind: z.literal('agent_version'),
    id,
    definition_id: id,
    version_number: z.int().min(1),
    spec,
    spec_sha256: sha256,
    published_at: moment,
  }),
  z.strictObject({
    kind: z.literal('model_profile'),
    ...definitionBase,
    alias: shortText,
    model_id: shortText,
    provider_kind: z.enum([
      'openai_hosted',
      'anthropic_hosted',
      'openai_compatible',
      'local_openai_compatible',
      'gemini_hosted',
      'azure_openai',
      'bedrock_hosted',
      'cohere_hosted',
      'voyage_hosted',
    ]),
    billing_owner: z.enum(['customer', 'ensemus']),
    capabilities: z.array(shortText).max(30),
    allowed_classes: z.array(z.enum(['public', 'internal', 'confidential', 'restricted'])).max(4),
    allowed_purposes: z.array(shortText).max(30),
    limits: z.strictObject({ maxInputTokens: z.int().min(1), maxOutputTokens: z.int().min(1) }),
  }),
  z.strictObject({
    kind: z.literal('rate_card'),
    ...definitionBase,
    profile_id: id,
    version: z.int().min(1),
    input_micros_per_mtok: z.int().min(0),
    output_micros_per_mtok: z.int().min(0),
    effective_from: moment,
  }),
  z.strictObject({
    kind: z.literal('agent_run'),
    ...definitionBase,
    work_unit_id: id,
    agent_version_id: id,
    status: z.enum([
      'queued',
      'preparing',
      'running',
      'paused',
      'waiting_for_approval',
      'waiting_for_child',
      'verifying',
      'completed',
      'failed',
      'cancelled',
      'budget_exhausted',
      'policy_denied',
      'timed_out',
      'outcome_unverified',
    ]),
    effective_classification: classification,
    model_turns: z.int().min(0),
    tool_calls: z.int().min(0),
    input_tokens: z.int().min(0),
    output_tokens: z.int().min(0),
    cost_micros: z.int().min(0),
  }),
  z.strictObject({
    kind: z.literal('execution_step'),
    id,
    run_id: id,
    step_number: z.int().min(0),
    step_kind: z.enum([
      'prepare',
      'model_turn',
      'tool_call',
      'approval_wait',
      'delegation',
      'verification',
    ]),
    state: z.enum(['in_flight', 'completed', 'failed', 'cancelled']),
    label_code: z.string().regex(/^[A-Z][A-Z0-9_]{1,63}$/),
    started_at: moment,
    work_unit_id: id,
  }),
  z.strictObject({
    kind: z.literal('agent_assignment'),
    id,
    work_unit_id: id,
    service_identity_id: id,
    agent_run_id: id,
    created_at: moment,
  }),
  z.strictObject({
    kind: z.literal('budget'),
    ...definitionBase,
    scope: z.enum(['organization', 'agent_version']),
    agent_version_id: id.nullable(),
    period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    limit_micros: z.int().min(0),
  }),
  z.strictObject({
    kind: z.literal('usage_entry'),
    ...definitionBase,
    work_unit_id: id,
    run_id: id,
    meter: z.enum(['model_input_tokens', 'model_output_tokens', 'tool_call']),
    quantity: z.int(),
    cost_micros: z.int(),
    billing_period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    commercial_mode: z.enum(['cloud', 'byom', 'sovereign']),
  }),
  z.strictObject({
    kind: z.literal('policy_definition'),
    ...definitionBase,
    version: z.int().min(1),
    sha256,
    // Source text is a quarantined definition, never accepted by the policy engine on import.
    document_text: z.string().max(200_000),
  }),
  z.strictObject({
    kind: z.literal('external_resource'),
    id,
    connection_id: id,
    stream: shortText,
    resource_type: shortText,
    external_id: text,
    external_version: text.nullable(),
    display_name: shortText.nullable(),
    classification,
    first_seen_at: moment,
  }),
  z.strictObject({
    kind: z.literal('external_acl'),
    id,
    resource_id: id,
    principal_kind: z.enum(['user', 'group', 'domain', 'anyone']),
    principal_external_id: text,
    access: z.enum(['read', 'write', 'owner']),
    membership_id: id.nullable(),
    team_id: id.nullable(),
    updated_at: moment,
  }),
  z.strictObject({
    kind: z.literal('mcp_definition'),
    id,
    connection_id: id,
    tool_name: shortText,
    definition_sha256: sha256,
    first_seen_at: moment,
  }),
  z.strictObject({
    kind: z.literal('client_reader'),
    id,
    client_id: id,
    membership_id: id,
    created_at: moment,
  }),
  z.strictObject({
    kind: z.literal('action_attempt'),
    id,
    external_action_id: id,
    work_unit_id: id,
    attempt_no: z.int().min(1).max(5),
    request_hash: sha256,
    outcome: z.enum(['accepted', 'rejected', 'not_sent', 'indeterminate']).nullable(),
    recorded_at: moment,
    finished_at: moment.nullable(),
  }),
  z.strictObject({
    kind: z.literal('knowledge_source'),
    ...definitionBase,
    source_kind: z.enum(['upload', 'connector']),
    connection_id: id.nullable(),
    external_resource_id: id.nullable(),
    classification,
    owner_membership_id: id.nullable(),
  }),
  z.strictObject({
    kind: z.literal('source_grant'),
    ...definitionBase,
    source_id: id,
    principal_kind: z.enum(['membership', 'team', 'organization']),
    membership_id: id.nullable(),
    team_id: id.nullable(),
  }),
  z.strictObject({
    kind: z.literal('knowledge_document'),
    ...definitionBase,
    source_id: id,
    version_no: z.int().min(1),
    title: z.string().min(1).max(512),
    content_sha256: sha256,
    size_bytes: z.int().min(0).max(26214400),
    media_type: shortText,
    classification,
    source_version: text.nullable(),
    superseded_at: moment.nullable(),
  }),
  z.strictObject({
    kind: z.literal('embedding_space'),
    ...definitionBase,
    model_id: shortText,
    dimension: z.int().min(1).max(8192),
    vector_space_version: shortText,
  }),
  z.strictObject({
    kind: z.literal('fact_definition'),
    ...definitionBase,
    subject_ref: ref,
    predicate: z.string().regex(/^[a-z][a-z0-9_.]{0,63}$/),
    claim_text: z.string().max(16384),
    classification,
    source_ids: z.array(id).max(1000),
  }),
  z.strictObject({
    kind: z.literal('fact_evidence'),
    id,
    fact_id: id,
    source_id: id,
    chunk_id: id,
    content_sha256: sha256,
    quote_start: z.int().min(0),
    quote_end: z.int().min(1),
    created_at: moment,
  }),
  z.strictObject({
    kind: z.literal('graph_edge'),
    ...definitionBase,
    from_ref: ref,
    to_ref: ref,
    relation: z.string().regex(/^[a-z][a-z0-9_]{0,63}$/),
    fact_id: id.nullable(),
  }),
  z.strictObject({
    kind: z.literal('artifact_citation'),
    id,
    artifact_id: id,
    source_id: id,
    document_id: id,
    chunk_id: id,
    content_sha256: sha256,
    artifact_start: z.int().min(0),
    artifact_end: z.int().min(1),
    created_at: moment,
    work_unit_ids: z.array(id).max(1000),
  }),
  ...m7PortableRecords,
]);
export type ExtensionRecord = z.infer<typeof extensionRecordSchema>;

export const EXTENSION_SECTION_KINDS = {
  agents: [
    'service_identity',
    'agent_definition',
    'agent_version',
    'model_profile',
    'rate_card',
    'agent_run',
    'execution_step',
    'agent_assignment',
    'studio_agent_draft',
    'studio_process_draft',
    'process_spec',
    'pack_installation',
    'pack_item',
  ],
  policy: [
    'budget',
    'usage_entry',
    'policy_definition',
    'security_settings',
    ...MEETING_CONFIGURATION_RECORD_KINDS,
    ...MEETING_HISTORY_RECORD_KINDS,
    'residency_requirement',
  ],
  skills: [
    ...SKILL_METADATA_RECORD_KINDS,
    'marketplace_publisher_history',
    'skill_upload_cleanup_history',
    'skill_bundle_version',
    'skill_test_history',
    'sandbox_run_receipt',
    ...marketplaceHistoryKinds,
  ],
  'custom-objects': [
    'custom_object_type',
    'custom_object_version',
    'custom_object_record',
    'custom_object_relation',
  ],
  knowledge: [
    'knowledge_source',
    'source_grant',
    'knowledge_document',
    'embedding_space',
    'fact_definition',
    'fact_evidence',
    'graph_edge',
    'artifact_citation',
  ],
  connections: ['external_resource', 'external_acl', 'mcp_definition', ...BUSINESS_RECORD_KINDS],
  clients: ['client_reader'],
  history: ['action_attempt'],
} as const;

export function assertPortableExtensionProfile(
  kind: ExtensionRecord['kind'],
  inventoryVersion: string | undefined,
) {
  if (
    (M7_PORTABLE_RECORD_KINDS as readonly string[]).includes(kind) &&
    (inventoryVersion === undefined || !isJoinedInventory(inventoryVersion))
  )
    throw new Error('RECORD_REFUSED');
  if (
    (SKILL_METADATA_RECORD_KINDS as readonly string[]).includes(kind) &&
    !carriesPortableSkillMetadata(inventoryVersion)
  )
    throw new Error('RECORD_REFUSED');
  if (kind === 'marketplace_publisher_history' && !carriesPublisherHistory(inventoryVersion))
    throw new Error('RECORD_REFUSED');
  if (
    (MEETING_CONFIGURATION_RECORD_KINDS as readonly string[]).includes(kind) &&
    !carriesMeetingConfiguration(inventoryVersion)
  )
    throw new Error('RECORD_REFUSED');
  if (
    (MEETING_HISTORY_RECORD_KINDS as readonly string[]).includes(kind) &&
    !carriesMeetingHistory(inventoryVersion)
  )
    throw new Error('RECORD_REFUSED');
  if (
    (BUSINESS_RECORD_KINDS as readonly string[]).includes(kind) &&
    !carriesBusinessReferences(inventoryVersion)
  )
    throw new Error('RECORD_REFUSED');
  if (kind === 'skill_upload_cleanup_history' && !carriesUploadCleanup(inventoryVersion))
    throw new Error('RECORD_REFUSED');
  if (kind === 'residency_requirement' && !carriesResidency(inventoryVersion))
    throw new Error('RECORD_REFUSED');
  if (
    (kind === 'skill_bundle_version' || kind === 'skill_test_history') &&
    !carriesSkillBundleOriginals(inventoryVersion)
  )
    throw new Error('RECORD_REFUSED');
  if (kind === 'sandbox_run_receipt' && !carriesSandboxHistory(inventoryVersion))
    throw new Error('RECORD_REFUSED');
  if (
    (marketplaceHistoryKinds as readonly string[]).includes(kind) &&
    inventoryVersion !== MARKETPLACE_HISTORY_PORTABILITY_VERSION
  )
    throw new Error('RECORD_REFUSED');
}

export function validatePortableRecord(
  section: string,
  raw: unknown,
  inventoryVersion: string = 'ensemus.m3-m7/3',
): CoreRecord | ExtensionRecord {
  const core = coreRecordSchema.safeParse(raw);
  if (core.success) return core.data;
  const extension = extensionRecordSchema.parse(raw);
  assertPortableExtensionProfile(extension.kind, inventoryVersion);
  const allowed = EXTENSION_SECTION_KINDS[section as keyof typeof EXTENSION_SECTION_KINDS] as
    readonly string[] | undefined;
  if (!allowed?.includes(extension.kind)) throw new Error('RECORD_REFUSED');
  return extension;
}

const sectionTotals = z.strictObject({ records: z.int().min(0), parts: z.int().min(0) });

/** The first thing an import reads, sealed like everything else. */
const manifestV1Schema = z.strictObject({
  format: z.literal('ensemus.organization_export'),
  schema_version: z.literal(1),
  export_id: id,
  organization_id: id,
  exported_at: moment,
  snapshot_at: moment,
  tombstones_through: moment,
  initiated_by_membership_id: id,
  source_release: z.string().min(1).max(64),
  scope: z.literal('standard'),
  /** What was left out, so nothing is missing silently. */
  excluded: z.strictObject({
    restricted_work: z.int().min(0),
    restricted_artifacts: z.int().min(0),
    restricted_clients: z.int().min(0),
  }),
  sections: z.record(z.string(), sectionTotals),
  parts: z
    .array(
      z.strictObject({
        path: z.string().min(1).max(100),
        section: z.string().min(1).max(64),
        records: z.int().min(0),
        plaintext_sha256: sha256,
        sealed_sha256: sha256,
        sealed_bytes: z.int().min(0),
      }),
    )
    .max(1_000_000),
  encryption: z.strictObject({
    scheme: z.literal('ensemus.sealed/v1'),
    recipient_key_id: z.string().regex(/^[0-9a-f]{32}$/),
  }),
});
const manifestV2Schema = manifestV1Schema.extend({
  schema_version: z.literal(2),
  inventory_version: z.enum([
    'ensemus.m3-m5/1',
    'ensemus.m3-m5/2',
    'ensemus.m3-m7/3',
    FEDERATION_PROFILE,
    SKILL_METADATA_PORTABILITY_VERSION,
    MARKETPLACE_PUBLISHER_PORTABILITY_VERSION,
    MEETING_CONFIGURATION_PORTABILITY_VERSION,
    MEETING_HISTORY_PORTABILITY_VERSION,
    BUSINESS_RECORD_PORTABILITY_VERSION,
    SKILL_UPLOAD_CLEANUP_PORTABILITY_VERSION,
    RESIDENCY_PORTABILITY_VERSION,
    SKILL_BUNDLE_PORTABILITY_VERSION,
    SANDBOX_HISTORY_PORTABILITY_VERSION,
    MARKETPLACE_HISTORY_PORTABILITY_VERSION,
  ]),
  record_max_bytes: z.literal(4 * 1024 * 1024).optional(),
  generated_bodies_excluded: z.int().min(0),
  sandbox_receipts_excluded: z.int().min(0).optional(),
  inventory: z
    .array(
      z.strictObject({
        table: z.string().regex(/^[a-z_]+\.[a-z_]+$/),
        section: z.enum(EXPORT_SECTIONS),
        disposition: z.enum([
          'records',
          'quarantined',
          'original_bytes',
          'rebuild',
          'private_excluded',
          'credentials_excluded',
          'operational_excluded',
        ]),
        version: z.literal(1),
      }),
    )
    .max(MANIFEST_INVENTORY_MAX),
});
export const exportManifestSchema = z
  .discriminatedUnion('schema_version', [manifestV1Schema, manifestV2Schema])
  .superRefine((value, ctx) => {
    const names = Object.keys(value.sections);
    if (
      names.length !== EXPORT_SECTIONS.length ||
      EXPORT_SECTIONS.some((name) => !names.includes(name))
    )
      ctx.addIssue({ code: 'custom', message: 'Incomplete section inventory' });
    for (const name of EXPORT_SECTIONS) {
      const parts = value.parts.filter((part) => part.section === name);
      const counts = value.sections[name];
      if (
        !counts ||
        counts.parts !== parts.length ||
        counts.records !== parts.reduce((sum, part) => sum + part.records, 0)
      )
        ctx.addIssue({ code: 'custom', message: 'Section totals differ' });
    }
    if (value.parts.some((part) => !(EXPORT_SECTIONS as readonly string[]).includes(part.section)))
      ctx.addIssue({ code: 'custom', message: 'Unknown section' });
    if (
      value.schema_version === 1 &&
      ['knowledge', 'agents', 'skills', 'policy', 'custom-objects'].some(
        (name) => value.sections[name]?.parts !== 0,
      )
    )
      ctx.addIssue({ code: 'custom', message: 'Legacy archives carry only core inert records' });
    if (
      value.schema_version === 2 &&
      carriesSandboxHistory(value.inventory_version) !==
        (value.sandbox_receipts_excluded !== undefined)
    )
      ctx.addIssue({
        code: 'custom',
        message: 'Sandbox receipt exclusions differ from inventory profile',
      });
    const joined = value.schema_version === 2 && isJoinedInventory(value.inventory_version);
    if (
      value.schema_version === 2 &&
      !carriesMeetingHistory(value.inventory_version) &&
      value.inventory.length > PROFILE_INVENTORY_MAX
    )
      ctx.addIssue({
        code: 'too_big',
        path: ['inventory'],
        origin: 'array',
        maximum: PROFILE_INVENTORY_MAX,
        inclusive: true,
        message: 'Inventory exceeds profile bound',
      });
    if (
      value.schema_version === 2 &&
      ((joined && value.record_max_bytes !== 4 * 1024 * 1024) ||
        (!joined && value.record_max_bytes !== undefined))
    )
      ctx.addIssue({ code: 'custom', message: 'Record bound differs from inventory profile' });
    if (
      (!joined && value.sections['custom-objects']?.parts !== 0) ||
      ((value.schema_version !== 2 || !carriesPortableSkillMetadata(value.inventory_version)) &&
        value.sections.skills?.parts !== 0)
    )
      ctx.addIssue({ code: 'custom', message: 'Section absent from this inventory profile' });
  });
export type ExportManifest = z.infer<typeof exportManifestSchema>;
