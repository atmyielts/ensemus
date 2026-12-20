// Typed, safe errors. Messages are fixed text meant for people, and never echo input or data.

export type ErrorCode =
  | 'IDEMPOTENCY_KEY_REUSED'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'VERSION_CONFLICT'
  | 'INVALID_TRANSITION'
  | 'PREREQUISITES_INCOMPLETE'
  | 'EVIDENCE_MISSING'
  | 'OWNER_CONFIRMATION_REQUIRED'
  | 'RUN_ALREADY_REQUESTED'
  | 'REASON_REQUIRED'
  | 'DEPENDENCY_CYCLE'
  | 'TEAM_CYCLE'
  | 'INVALID_STATE'
  | 'INVALID_INPUT'
  | 'FILE_TOO_LARGE'
  | 'MENTION_NO_ACCESS'
  | 'TOO_MANY_SCHEDULES'
  | 'TOO_MANY_ALERT_CHANNELS'
  | 'TOO_MANY_SAVED_VIEWS'
  | 'TOO_MANY_PAGES'
  | 'STARTER_ALREADY_ADDED'
  | 'APPROVAL_NOT_PENDING'
  | 'APPROVAL_EXPIRED'
  | 'APPROVAL_WRONG_APPROVER'
  | 'APPROVAL_HASH_MISMATCH'
  | 'APPROVAL_SELF_APPROVAL'
  | 'APPROVAL_STALE'
  | 'DECIDE_IN_APP'
  | 'TELEGRAM_CHAT_IN_USE'
  | 'TOO_MANY_RULES'
  | 'TOO_MANY_INBOXES'
  | 'ALREADY_INSTALLED'
  | 'TOO_MANY_EXAMPLES'
  | 'TOO_MANY_KEYS'
  | 'ALREADY_REQUESTED'
  | 'SECOND_PERSON_REQUIRED'
  | 'AUDIT_RANGE_TOO_BIG'
  | 'TOO_MANY_WEBHOOKS'
  | 'REVIEW_ALREADY_OPEN'
  | 'INVITATION_INVALID'
  | 'LAST_OWNER'
  | 'RESTORE_PENDING'
  | 'TENANT_BUSY'
  | 'EXTERNAL_ACTION_NOT_EDITABLE'
  | 'EXTERNAL_ACTION_NOT_RESOLVABLE'
  | 'EXTERNAL_ACTION_NOT_RETRYABLE'
  | 'CONNECTION_NOT_ACTIVE'
  | 'CONNECTOR_NOT_AVAILABLE'
  | 'RESTRICTED_NOT_ALLOWED'
  | 'MODEL_PROFILE_NOT_ACTIVE'
  | 'MODEL_PROBE_REQUIRED'
  | 'MODEL_ENDPOINT_NOT_ALLOWED'
  | 'MODEL_CREDENTIALS_NOT_REVIEWED'
  | 'MODEL_UNAVAILABLE'
  | 'RATE_CARD_MISSING'
  | 'BUDGET_NOT_CONFIGURED'
  | 'BUDGET_EXHAUSTED'
  | 'ENTITLEMENT_DENIED'
  | 'POLICY_DENIED'
  | 'AGENT_SPEC_INVALID'
  | 'AGENT_EVALUATION_REQUIRED'
  | 'AGENT_EVALUATION_UNVERIFIED'
  | 'AGENT_EVALUATION_STALE'
  | 'AGENT_EVALUATION_SCRIPTED'
  | 'AGENT_EVALUATION_MODEL_CHANGED'
  | 'AGENT_RUN_ACTIVE'
  | 'AGENT_RUN_NOT_CONTROLLABLE'
  | 'AI_HALTED'
  | 'KILL_SWITCH_NOT_YOURS'
  | 'TOOL_DENIED'
  | 'NO_ELIGIBLE_APPROVER'
  | 'DELEGATION_DENIED'
  | 'KNOWLEDGE_SOURCE_CLOSED'
  | 'KNOWLEDGE_FILE_INFECTED'
  | 'KNOWLEDGE_FORMAT_UNSUPPORTED'
  | 'KNOWLEDGE_GRANT_TOO_WIDE'
  | 'KNOWLEDGE_GRANT_ON_CONNECTOR_SOURCE'
  | 'KNOWLEDGE_NO_MODEL'
  | 'KNOWLEDGE_MODEL_NOT_CHOSEN'
  | 'KNOWLEDGE_FACT_NEEDS_EVIDENCE'
  | 'KNOWLEDGE_FACT_NEEDS_PERSON'
  | 'KNOWLEDGE_ARTIFACT_NOT_GROUNDED'
  | 'MCP_TOOL_NOT_APPROVED'
  | 'CLIENT_ONBOARDING_EXISTS'
  | 'CAPABILITY_UNAVAILABLE'
  | 'MFA_REQUIRED'
  | 'SSO_REQUIRED'
  | 'SSO_DOMAIN_NOT_VERIFIED'
  | 'SIMULATION_REQUIRED'
  | 'SIMULATION_STALE'
  | 'REVIEW_SELF_DECISION'
  | 'REVIEW_NOT_APPROVED'
  | 'GRAPH_INVALID'
  | 'DRAFT_INVALID'
  | 'OBJECT_SCHEMA_INVALID'
  | 'OBJECT_RECORD_INVALID'
  | 'PACK_INVALID'
  | 'OBJECT_TYPE_ARCHIVED'
  | 'PACK_CAPABILITY_UNREVIEWED'
  | 'PACK_NOT_ROLLBACKABLE'
  | 'OUTCOME_CHANGED'
  | 'LICENSE_NOT_VALID'
  | 'EXPORT_ALREADY_RUNNING'
  | 'EXPORT_NOT_READY'
  | 'EXPORT_SUPERSEDED'
  | 'IMPORT_TARGET_NOT_EMPTY'
  | 'IMPORT_ALREADY_USED'
  | 'IMPORTED_PERSON_ALREADY_LINKED'
  // M8 (ADR-032).
  | 'BILLING_NOT_ENABLED'
  | 'RATE_CARD_NOT_APPROVED'
  | 'PLAN_NOT_AVAILABLE'
  | 'SUBSCRIPTION_EXISTS'
  | 'NO_SUBSCRIPTION'
  | 'QUOTE_CHANGED'
  | 'TOP_UP_NOT_ALLOWED'
  | 'TAX_TREATMENT_MISSING'
  | 'TAX_PROVIDER_UNAVAILABLE'
  | 'INVOICE_NOT_PAYABLE'
  | 'PAYMENT_NOT_RESOLVABLE'
  | 'PAYMENT_DOES_NOT_MATCH'
  | 'PAYMENT_REFERENCE_USED'
  | 'PAYMENT_UNDER_WAY'
  | 'PAYMENT_PROCESSOR_NOT_CONFIGURED'
  | 'TENANT_READ_ONLY'
  | 'TENANT_SUSPENDED'
  | 'LEGAL_HOLD_ACTIVE'
  | 'OBJECT_DELETE_UNCONFIRMED'
  | 'OBJECT_DELETE_IN_PROGRESS'
  | 'RETENTION_BASIS_REQUIRED'
  | 'OFFBOARDING_IN_PROGRESS'
  | 'OFFBOARDING_NOT_CANCELLABLE'
  | 'OFFBOARDING_CONFIRMATION_MISMATCH'
  | 'BREAK_GLASS_DISABLED'
  | 'BREAK_GLASS_NOT_AUTHORIZABLE'
  // Workspace suites (ADR-038).
  | 'OAUTH_STATE_INVALID'
  | 'OAUTH_DENIED'
  | 'OAUTH_EXPIRED'
  | 'OAUTH_EXCHANGE_FAILED'
  | 'OAUTH_SCOPES_INSUFFICIENT'
  | 'OAUTH_CLIENT_NOT_CONFIGURED'
  | 'OAUTH_CAPABILITY_UNAVAILABLE'
  | 'MEMBER_CAPABILITY_NOT_ALLOWED'
  | 'DIRECTORY_TEAM_READ_ONLY'
  | 'RECORD_VERSION_REQUIRED'
  | 'RECORD_VERSION_STALE'
  | 'CONNECTION_SCOPE_MISSING'
  | 'MEETINGS_NOT_ENABLED'
  | 'CONSENT_INCOMPLETE'
  | 'CONSENT_NOT_YOURS'
  | 'CONSENT_NOTICE_NOT_CURRENT'
  | 'PROVIDER_NOT_APPROVED'
  | 'PROVIDER_APPROVAL_EXPIRED'
  | 'CLASSIFICATION_NOT_ALLOWED'
  | 'MEETING_PURGED'
  | 'MEETING_NOTES_REQUIRED'
  | 'MEETING_PARTICIPANTS_FROZEN'
  | 'PROPOSAL_ALREADY_DECIDED'
  | 'FEATURE_NOT_ENABLED'
  | 'SKILL_NAME_TAKEN'
  | 'SKILL_SIGNER_KEY_INVALID'
  | 'SKILL_SIGNER_EXISTS'
  | 'SKILL_BUNDLE_TOO_LARGE'
  | 'SKILL_UPLOAD_PENDING'
  | 'SKILL_VERSION_NOT_PUBLISHABLE'
  | 'SKILL_PUBLISH_SAME_PERSON'
  | 'SKILL_VERSION_NOT_USABLE'
  | 'AGENT_LINK_UNAVAILABLE'
  | 'SANDBOX_INPUT_TOO_LARGE'
  | 'SANDBOX_CLASSIFICATION_NOT_ALLOWED'
  | 'SANDBOX_RUN_NOT_CANCELLABLE'
  | 'MARKETPLACE_PUBLISHER_REQUIRED'
  | 'MARKETPLACE_PUBLISHER_EXISTS'
  | 'MARKETPLACE_NOT_PUBLIC'
  | 'MARKETPLACE_VERSION_NOT_SUBMITTABLE'
  | 'MARKETPLACE_SUBMISSION_NOT_WITHDRAWABLE'
  | 'MARKETPLACE_LISTING_NOT_AVAILABLE'
  | 'MARKETPLACE_ALREADY_INSTALLED'
  | 'FEDERATION_NOT_AVAILABLE'
  | 'FEDERATION_DISABLED'
  | 'FEDERATION_OPEN_GRANTS'
  | 'FEDERATION_INVITATION_ALREADY_ISSUED'
  | 'FEDERATION_INVITATION_INVALID'
  | 'FEDERATION_TERMS_CHANGED'
  | 'FEDERATION_GRANT_NOT_OPEN'
  | 'FEDERATION_KIND_NOT_ALLOWED'
  | 'FEDERATION_CLASSIFICATION_TOO_HIGH'
  | 'FEDERATION_ITEM_NOT_WITHDRAWABLE'
  | 'RESIDENCY_REGION_NOT_OFFERED'
  | 'RESIDENCY_DENIED'
  | 'TENANCY_SINGLE_ORGANIZATION'
  | 'CLIENT_HAS_OPEN_WORK'
  | 'PROJECT_HAS_OPEN_WORK'
  | 'CLIENT_ARCHIVED'
  | 'PROJECT_ARCHIVED'
  | 'ACCESS_CHANGE_UNCONFIRMED'
  | 'MANAGER_CYCLE'
  | 'DIRECTORY_TURNED_OFF'
  | 'PLAN_MEMBER_LIMIT';

const MESSAGES: Record<ErrorCode, string> = {
  IDEMPOTENCY_KEY_REUSED: 'This request key was already used with different details.',
  NOT_FOUND: 'Not found or not permitted.',
  FORBIDDEN: 'You do not have permission to do that.',
  VERSION_CONFLICT: 'Someone else changed this first. Reload to see the latest version.',
  INVALID_TRANSITION: 'That status change is not allowed from the current status.',
  PREREQUISITES_INCOMPLETE: 'This work is waiting on prerequisites that are not complete.',
  EVIDENCE_MISSING: 'The evidence this work requires has not been provided yet.',
  OWNER_CONFIRMATION_REQUIRED:
    'This work asks for no evidence, so only its accountable owner can confirm it is done.',
  RUN_ALREADY_REQUESTED: 'Someone already asked this plan to run. That request still stands.',
  REASON_REQUIRED: 'A reason is required.',
  DEPENDENCY_CYCLE: 'That dependency would create a loop.',
  TEAM_CYCLE: 'A team cannot sit inside itself or inside one of its own teams.',
  INVALID_STATE: 'That cannot be done in the current state.',
  INVALID_INPUT: 'Please check the details and try again.',
  FILE_TOO_LARGE: 'That file is larger than 25 MB, so it was not added. Attach a smaller one.',
  TOO_MANY_SCHEDULES:
    'You have as much repeating work as one person can have. End some you no longer need.',
  TOO_MANY_ALERT_CHANNELS:
    'You already have as many alert channels as one person can. Remove one you no longer use.',
  TOO_MANY_SAVED_VIEWS:
    'You already have as many saved filters as one person can. Remove one you no longer use.',
  TOO_MANY_PAGES: 'You already have as many pages as one person can. Delete one you no longer use.',
  STARTER_ALREADY_ADDED:
    'This example company is already in your organization. Remove it first to add it again.',
  MENTION_NO_ACCESS:
    'Someone you mentioned cannot see this work, so nothing was posted. Take their name out, or ask for them to be added to the work first.',
  APPROVAL_NOT_PENDING: 'This approval has already been decided.',
  APPROVAL_EXPIRED: 'This approval has expired.',
  APPROVAL_WRONG_APPROVER: 'This approval is assigned to someone else.',
  APPROVAL_HASH_MISMATCH: 'The action changed after you reviewed it. Review it again.',
  APPROVAL_SELF_APPROVAL: 'You cannot approve your own request.',
  APPROVAL_STALE: 'This work changed after the review was requested. Ask for a new review.',
  DECIDE_IN_APP: 'This step has to be decided in Ensemus itself.',
  TELEGRAM_CHAT_IN_USE:
    'This chat already takes commands for another company. Turn that off there first.',
  TOO_MANY_RULES: 'Your company already has as many rules as it can. Remove one it no longer uses.',
  ALREADY_INSTALLED: 'This is already installed. Remove it first to install it again.',
  TOO_MANY_EXAMPLES: 'This assistant already has as many examples as it can. Remove one first.',
  TOO_MANY_KEYS: 'Your company already has as many API keys as it can. Revoke one first.',
  ALREADY_REQUESTED: 'This has already been asked for, and is waiting.',
  AUDIT_RANGE_TOO_BIG: 'That range holds too many entries for one file. Choose fewer days.',
  SECOND_PERSON_REQUIRED:
    'Your company asks a second person to agree to this step first. Ask someone to co-sign it.',
  TOO_MANY_WEBHOOKS: 'Your company already has as many webhooks as it can. Remove one first.',
  TOO_MANY_INBOXES:
    'Your company already has as many shared inboxes as it can. Remove one it no longer uses.',
  REVIEW_ALREADY_OPEN: 'A review of this work is already open. It has to be decided first.',
  INVITATION_INVALID: 'This invitation is not valid. Ask for a new one.',
  LAST_OWNER: 'An organization must keep at least one owner.',
  RESTORE_PENDING:
    'This organization is being restored from a backup, and is unavailable until that is finished.',
  TENANT_BUSY:
    'This organization is busy with another change right now, so nothing was changed. Try again in a moment.',
  EXTERNAL_ACTION_NOT_EDITABLE:
    'This can no longer be changed, because Ensemus has already tried to send it.',
  EXTERNAL_ACTION_NOT_RESOLVABLE: 'Only an action in an unknown state can be resolved.',
  EXTERNAL_ACTION_NOT_RETRYABLE: 'Only an action that was not sent can be asked for again.',
  CONNECTION_NOT_ACTIVE: 'This connection is not active.',
  CONNECTOR_NOT_AVAILABLE: 'This connector is not available on this deployment.',
  RESTRICTED_NOT_ALLOWED: 'Restricted work cannot be sent outside this deployment.',
  MODEL_PROFILE_NOT_ACTIVE: 'This model profile is not active.',
  MODEL_PROBE_REQUIRED: 'This model profile has to pass its test before it can be used.',
  MODEL_ENDPOINT_NOT_ALLOWED: 'That address cannot be used for a model on this deployment.',
  MODEL_CREDENTIALS_NOT_REVIEWED:
    'Keys for hosted providers are not enabled on this deployment yet.',
  MODEL_UNAVAILABLE:
    'The approved model is not available, so nothing was sent. Your work is unchanged.',
  RATE_CARD_MISSING: 'This model profile has no rate card, so its cost cannot be measured.',
  BUDGET_NOT_CONFIGURED: 'No budget is set, so agents cannot run yet.',
  BUDGET_EXHAUSTED: 'The budget for this has been used up.',
  ENTITLEMENT_DENIED: 'Your plan does not include this.',
  POLICY_DENIED: 'Your organization’s policy does not allow this.',
  AGENT_SPEC_INVALID: 'This agent definition is not valid.',
  AGENT_EVALUATION_REQUIRED:
    'This agent version needs a passing evaluation before it can be published.',
  AGENT_EVALUATION_UNVERIFIED:
    'This evaluation report is not signed by an evaluator this deployment trusts, or it was changed.',
  AGENT_EVALUATION_STALE: 'This evaluation report is too old. Run the evaluation again.',
  AGENT_EVALUATION_SCRIPTED:
    'A scripted evaluation can only publish a sandbox agent. This agent needs an evaluation against a model.',
  AGENT_EVALUATION_MODEL_CHANGED:
    'The model has changed since this agent was checked. Run the checks again.',
  AGENT_RUN_ACTIVE: 'An agent is already running on this work.',
  AGENT_RUN_NOT_CONTROLLABLE: 'This run has finished, so it cannot be changed.',
  AI_HALTED: 'Agents are stopped on this deployment right now.',
  KILL_SWITCH_NOT_YOURS: 'This stop was set by the operator of this deployment.',
  TOOL_DENIED: 'This agent is not allowed to do that.',
  NO_ELIGIBLE_APPROVER: 'Nobody else can approve this, so it was not sent.',
  DELEGATION_DENIED: 'An agent cannot give another agent more than it has itself.',
  KNOWLEDGE_SOURCE_CLOSED: 'This source has been removed, and cannot be used again.',
  KNOWLEDGE_FILE_INFECTED:
    'The virus check found something unsafe in this file, so it cannot be downloaded.',
  KNOWLEDGE_FORMAT_UNSUPPORTED: 'That kind of file cannot be added to company knowledge yet.',
  KNOWLEDGE_GRANT_TOO_WIDE: 'A source this sensitive cannot be shared that widely.',
  KNOWLEDGE_GRANT_ON_CONNECTOR_SOURCE:
    'Who can see this comes from where it is stored. Change it there.',
  KNOWLEDGE_NO_MODEL: 'No approved model can answer this. Your documents were not sent anywhere.',
  KNOWLEDGE_MODEL_NOT_CHOSEN: 'Choose a model that is approved for a question this private.',
  KNOWLEDGE_FACT_NEEDS_EVIDENCE:
    'A fact has to rest on a passage from a source that is still open.',
  KNOWLEDGE_FACT_NEEDS_PERSON:
    'Only a person who did not propose this fact can verify it, as themselves.',
  KNOWLEDGE_ARTIFACT_NOT_GROUNDED:
    'This cannot be accepted yet, because its citations have not all been confirmed.',
  MCP_TOOL_NOT_APPROVED: 'An administrator has not approved this tool.',
  CLIENT_ONBOARDING_EXISTS: 'This deal already has an onboarding.',
  CAPABILITY_UNAVAILABLE: 'This is not available on this deployment yet.',
  MFA_REQUIRED: 'Confirm it is you with your authenticator app, then try again.',
  SSO_REQUIRED: 'This organization asks you to sign in through its identity provider.',
  SSO_DOMAIN_NOT_VERIFIED: 'This email domain has not been verified by the operator yet.',
  SIMULATION_REQUIRED: 'Run a simulation first. Nothing is published without one.',
  SIMULATION_STALE: 'This changed after it was simulated. Run the simulation again.',
  REVIEW_SELF_DECISION: 'This asks for something risky, so someone else has to review it.',
  REVIEW_NOT_APPROVED: 'This has not been approved for publishing.',
  GRAPH_INVALID: 'This workflow cannot be run as drawn. Fix what is marked and try again.',
  DRAFT_INVALID: 'This agent cannot be published as set up. Fix what is marked and try again.',
  OBJECT_SCHEMA_INVALID: 'That shape is not allowed. Fix what is marked and try again.',
  OBJECT_RECORD_INVALID: 'That does not fit this type. Fix what is marked and try again.',
  PACK_INVALID: 'This pack cannot be installed.',
  OBJECT_TYPE_ARCHIVED: 'This record type is archived. Restore it first, then try again.',
  PACK_CAPABILITY_UNREVIEWED: 'Everything this pack asks for has to be decided first.',
  PACK_NOT_ROLLBACKABLE: 'There is no earlier version of this pack to go back to.',
  OUTCOME_CHANGED: 'This preview changed after you read it. Read it again.',
  LICENSE_NOT_VALID:
    'That file could not be verified, so nothing was changed. Everything already installed stays as it was.',
  EXPORT_ALREADY_RUNNING: 'An export of this organization is already running.',
  EXPORT_NOT_READY: 'This export is not ready to download.',
  EXPORT_SUPERSEDED:
    'Data or access changed after this export started, so this copy can no longer be downloaded. Make a new export.',
  IMPORT_TARGET_NOT_EMPTY: 'An archive can only be imported into a new, empty organization.',
  IMPORT_ALREADY_USED: 'This organization has already taken an archive.',
  IMPORTED_PERSON_ALREADY_LINKED: 'This person has already been linked to a member.',
  BILLING_NOT_ENABLED: 'Billing is not available on this deployment.',
  RATE_CARD_NOT_APPROVED: 'Nothing can be billed until an approved rate card is in place.',
  PLAN_NOT_AVAILABLE: 'That plan is not available.',
  SUBSCRIPTION_EXISTS: 'This organization already has a subscription.',
  NO_SUBSCRIPTION: 'This organization has no subscription.',
  QUOTE_CHANGED:
    'The price changed after you saw it, so nothing was bought. Check it and try again.',
  TOP_UP_NOT_ALLOWED: 'This plan does not allow top-ups.',
  TAX_TREATMENT_MISSING: 'Tax for this place has not been set up, so no invoice can be issued yet.',
  TAX_PROVIDER_UNAVAILABLE: 'Tax could not be worked out just now. Nothing was charged.',
  INVOICE_NOT_PAYABLE: 'This invoice cannot be paid in its current state.',
  PAYMENT_NOT_RESOLVABLE: 'Only a payment in an unknown state can be resolved.',
  PAYMENT_DOES_NOT_MATCH: 'The amount or the currency is not what this invoice asks for.',
  PAYMENT_REFERENCE_USED: 'This payment reference has already settled an invoice.',
  PAYMENT_UNDER_WAY: 'A payment for this invoice is under way. Wait until it ends.',
  PAYMENT_PROCESSOR_NOT_CONFIGURED: 'Payments are not set up on this deployment.',
  TENANT_READ_ONLY:
    'This organization is read-only, so nothing can be changed. Billing and support still work.',
  TENANT_SUSPENDED:
    'This organization is suspended. Its data is kept, and billing, export and support still work.',
  LEGAL_HOLD_ACTIVE: 'This is under a legal hold, so it cannot be deleted.',
  OBJECT_DELETE_UNCONFIRMED:
    'Storage has not confirmed this deletion. Its recovery evidence must be reviewed before trying again.',
  OBJECT_DELETE_IN_PROGRESS:
    'A file deletion is already in progress or unconfirmed. A new hold cannot promise to preserve those bytes yet.',
  RETENTION_BASIS_REQUIRED: 'A retention period has to say whose sign-off it rests on.',
  OFFBOARDING_IN_PROGRESS: 'This organization is already being offboarded.',
  OFFBOARDING_NOT_CANCELLABLE: 'Erasure has started, so this can no longer be cancelled.',
  OFFBOARDING_CONFIRMATION_MISMATCH: 'That does not match this organization’s name.',
  BREAK_GLASS_DISABLED: 'Support access to content is turned off on this deployment.',
  BREAK_GLASS_NOT_AUTHORIZABLE: 'This request can no longer be decided.',
  OAUTH_STATE_INVALID:
    'This sign-in link is not valid or has already been used. Start connecting again from the connections page.',
  OAUTH_DENIED: 'Access was not granted, so nothing was connected.',
  OAUTH_EXPIRED: 'This took longer than ten minutes, so nothing was connected. Start again.',
  OAUTH_EXCHANGE_FAILED:
    'The provider did not finish connecting, so nothing was connected. Start again. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.',
  OAUTH_SCOPES_INSUFFICIENT:
    'Some of the access you chose was not granted, so nothing was connected. Start again and allow all of it. If it was Microsoft 365, an administrator of that directory can remove the app’s consent under Enterprise applications in Microsoft Entra.',
  OAUTH_CLIENT_NOT_CONFIGURED:
    'The app chosen to connect through is not set up here, so nothing was connected. Start again with your own app’s details, or ask whoever runs Ensemus for you to set up its app.',
  OAUTH_CAPABILITY_UNAVAILABLE: 'That kind of access cannot be connected yet.',
  MEMBER_CAPABILITY_NOT_ALLOWED:
    'Your organization does not let members connect that kind of access, so nothing was connected. Ask an administrator to allow it.',
  DIRECTORY_TEAM_READ_ONLY:
    'This team comes from your directory, so it changes only there. Change the group at the provider.',
  RECORD_VERSION_REQUIRED:
    'The source did not provide a record version, so this update cannot be safely proposed. Make the change in the source system.',
  RECORD_VERSION_STALE: 'This record changed at its source. Reload to see the latest version.',
  CONNECTION_SCOPE_MISSING: 'This connection was not given permission to change records.',
  MEETINGS_NOT_ENABLED: 'Meetings are not turned on for this organization.',
  CONSENT_INCOMPLETE: 'Everyone listed has to agree before this can go ahead.',
  CONSENT_NOT_YOURS: 'Only that person can record this, or the organizer for someone outside.',
  CONSENT_NOTICE_NOT_CURRENT: 'The notice changed. Read the current one and answer again.',
  PROVIDER_NOT_APPROVED: 'An administrator has not approved this provider for this use.',
  PROVIDER_APPROVAL_EXPIRED: 'The approval for this provider expired.',
  CLASSIFICATION_NOT_ALLOWED:
    'This provider approval does not cover this meeting’s classification.',
  MEETING_PURGED: 'This meeting was removed when someone withdrew their consent.',
  MEETING_NOTES_REQUIRED: 'Add notes before requesting a summary or suggestions.',
  MEETING_PARTICIPANTS_FROZEN: 'Notes exist, so who was there can no longer change.',
  PROPOSAL_ALREADY_DECIDED: 'Someone has already decided this.',
  FEATURE_NOT_ENABLED: 'This is not switched on for this deployment.',
  SKILL_NAME_TAKEN: 'A skill with that name already exists here. Choose another.',
  SKILL_SIGNER_KEY_INVALID: 'That is not a valid Ed25519 public key.',
  SKILL_SIGNER_EXISTS:
    'That key is already on file. A key that was revoked cannot be trusted again.',
  SKILL_BUNDLE_TOO_LARGE: 'That bundle is larger than 8 MiB, so it was not stored.',
  SKILL_UPLOAD_PENDING:
    'This bundle upload is still being checked. Wait a moment, then select the same file and retry.',
  SKILL_VERSION_NOT_PUBLISHABLE:
    'This version cannot be published. It has to be verified, and its signer still trusted.',
  SKILL_PUBLISH_SAME_PERSON: 'Someone other than whoever uploaded this version has to publish it.',
  SKILL_VERSION_NOT_USABLE: 'This skill version cannot be used right now.',
  AGENT_LINK_UNAVAILABLE: 'This agent cannot request a sandbox on this deployment.',
  SANDBOX_INPUT_TOO_LARGE: 'That input is larger than 1 MiB, so it was not accepted.',
  SANDBOX_CLASSIFICATION_NOT_ALLOWED: 'This skill cannot be given data of that classification.',
  SANDBOX_RUN_NOT_CANCELLABLE: 'This run has already finished.',
  MARKETPLACE_PUBLISHER_REQUIRED: 'This organization has to become a publisher first.',
  MARKETPLACE_PUBLISHER_EXISTS: 'This organization is already a publisher.',
  MARKETPLACE_NOT_PUBLIC:
    'Only a package marked public can be submitted, because other organizations would see it.',
  MARKETPLACE_VERSION_NOT_SUBMITTABLE:
    'Only a verified version of your own package, signed by a key you still trust, can be submitted.',
  MARKETPLACE_SUBMISSION_NOT_WITHDRAWABLE:
    'This can no longer be withdrawn. If it is listed, ask for it to be delisted.',
  MARKETPLACE_LISTING_NOT_AVAILABLE: 'That listing is not available.',
  MARKETPLACE_ALREADY_INSTALLED: 'This organization already has this listing.',
  FEDERATION_NOT_AVAILABLE: 'Working with other organizations is not available on this deployment.',
  FEDERATION_DISABLED: 'Your organization has not turned on working with other organizations.',
  FEDERATION_OPEN_GRANTS: 'End what is shared with other organizations before turning this off.',
  FEDERATION_INVITATION_ALREADY_ISSUED: 'This request already created an invitation.',
  FEDERATION_INVITATION_INVALID: 'This invitation is not valid. Ask for a new one.',
  FEDERATION_TERMS_CHANGED: 'What was shared for review changed. Read it again before agreeing.',
  FEDERATION_GRANT_NOT_OPEN: 'This arrangement with the other organization is not open.',
  FEDERATION_KIND_NOT_ALLOWED: 'This arrangement does not cover sending that.',
  FEDERATION_CLASSIFICATION_TOO_HIGH:
    'This is more sensitive than this arrangement allows, so it was not sent.',
  FEDERATION_ITEM_NOT_WITHDRAWABLE: 'This can no longer be withdrawn.',
  RESIDENCY_REGION_NOT_OFFERED: 'This deployment does not run in that region.',
  RESIDENCY_DENIED: 'Your organization requires its data to stay in a region this would leave.',
  TENANCY_SINGLE_ORGANIZATION: 'This deployment is dedicated to one organization.',
  CLIENT_HAS_OPEN_WORK:
    'Some of its work is still open. Finish or stop that work first, then archive the client.',
  PROJECT_HAS_OPEN_WORK:
    'Some of its work is still open. Finish or stop that work first, then archive the project.',
  CLIENT_ARCHIVED: 'That client is archived. Bring the client back first.',
  PROJECT_ARCHIVED: 'That project is archived. Bring the project back first.',
  ACCESS_CHANGE_UNCONFIRMED:
    'That would change who can see this. Check who gains or loses sight of it, then confirm.',
  MANAGER_CYCLE: 'Someone cannot report to themselves, or to anyone who reports to them.',
  DIRECTORY_TURNED_OFF:
    'Your company directory turned this person’s access off, so it can only be turned on again there.',
  PLAN_MEMBER_LIMIT:
    'Your plan has no room for another active person. Disable someone else or change the plan first.',
};

export class AppError extends Error {
  override name = 'AppError';
  constructor(
    readonly code: ErrorCode,
    /** What the audit log calls this, when that says more than the person is told. */
    readonly auditAs?: 'FOREIGN_REFERENCE',
  ) {
    super(MESSAGES[code]);
  }
}

/**
 * A request named a project, person, team or client that is not in this tenant. Every form only ever
 * offers ones that are, so this is someone writing their own request. They hear what a typing mistake
 * would hear, whether it exists elsewhere or nowhere, so no ID can be probed, and the log says what it
 * was (NEXT-01).
 */
export const foreignReference = () => new AppError('INVALID_INPUT', 'FOREIGN_REFERENCE');

export const HTTP_STATUS: Record<ErrorCode, number> = {
  IDEMPOTENCY_KEY_REUSED: 409,
  NOT_FOUND: 404,
  FORBIDDEN: 403,
  VERSION_CONFLICT: 409,
  INVALID_TRANSITION: 409,
  PREREQUISITES_INCOMPLETE: 409,
  EVIDENCE_MISSING: 409,
  OWNER_CONFIRMATION_REQUIRED: 403,
  RUN_ALREADY_REQUESTED: 409,
  REASON_REQUIRED: 400,
  DEPENDENCY_CYCLE: 409,
  TEAM_CYCLE: 409,
  INVALID_STATE: 409,
  INVALID_INPUT: 400,
  FILE_TOO_LARGE: 413,
  MENTION_NO_ACCESS: 400,
  TOO_MANY_SCHEDULES: 409,
  TOO_MANY_ALERT_CHANNELS: 409,
  TOO_MANY_SAVED_VIEWS: 409,
  TOO_MANY_PAGES: 409,
  STARTER_ALREADY_ADDED: 409,
  APPROVAL_NOT_PENDING: 409,
  APPROVAL_EXPIRED: 409,
  APPROVAL_WRONG_APPROVER: 403,
  APPROVAL_HASH_MISMATCH: 409,
  APPROVAL_SELF_APPROVAL: 403,
  APPROVAL_STALE: 409,
  DECIDE_IN_APP: 403,
  TELEGRAM_CHAT_IN_USE: 409,
  TOO_MANY_RULES: 409,
  TOO_MANY_INBOXES: 409,
  ALREADY_INSTALLED: 409,
  TOO_MANY_EXAMPLES: 409,
  TOO_MANY_KEYS: 409,
  ALREADY_REQUESTED: 409,
  SECOND_PERSON_REQUIRED: 409,
  AUDIT_RANGE_TOO_BIG: 422,
  TOO_MANY_WEBHOOKS: 409,
  REVIEW_ALREADY_OPEN: 409,
  INVITATION_INVALID: 400,
  LAST_OWNER: 409,
  RESTORE_PENDING: 503,
  TENANT_BUSY: 503,
  EXTERNAL_ACTION_NOT_EDITABLE: 409,
  EXTERNAL_ACTION_NOT_RESOLVABLE: 409,
  EXTERNAL_ACTION_NOT_RETRYABLE: 409,
  CONNECTION_NOT_ACTIVE: 409,
  CONNECTOR_NOT_AVAILABLE: 409,
  RESTRICTED_NOT_ALLOWED: 403,
  MODEL_PROFILE_NOT_ACTIVE: 409,
  MODEL_PROBE_REQUIRED: 409,
  MODEL_ENDPOINT_NOT_ALLOWED: 400,
  MODEL_CREDENTIALS_NOT_REVIEWED: 409,
  MODEL_UNAVAILABLE: 503,
  RATE_CARD_MISSING: 409,
  BUDGET_NOT_CONFIGURED: 409,
  BUDGET_EXHAUSTED: 409,
  ENTITLEMENT_DENIED: 403,
  POLICY_DENIED: 403,
  AGENT_SPEC_INVALID: 400,
  AGENT_EVALUATION_REQUIRED: 409,
  AGENT_EVALUATION_UNVERIFIED: 409,
  AGENT_EVALUATION_STALE: 409,
  AGENT_EVALUATION_SCRIPTED: 409,
  AGENT_EVALUATION_MODEL_CHANGED: 409,
  AGENT_RUN_ACTIVE: 409,
  AGENT_RUN_NOT_CONTROLLABLE: 409,
  AI_HALTED: 503,
  KILL_SWITCH_NOT_YOURS: 403,
  TOOL_DENIED: 403,
  NO_ELIGIBLE_APPROVER: 409,
  DELEGATION_DENIED: 403,
  KNOWLEDGE_SOURCE_CLOSED: 409,
  KNOWLEDGE_FILE_INFECTED: 403,
  KNOWLEDGE_FORMAT_UNSUPPORTED: 415,
  KNOWLEDGE_GRANT_TOO_WIDE: 403,
  KNOWLEDGE_GRANT_ON_CONNECTOR_SOURCE: 409,
  KNOWLEDGE_NO_MODEL: 409,
  KNOWLEDGE_MODEL_NOT_CHOSEN: 409,
  KNOWLEDGE_FACT_NEEDS_EVIDENCE: 409,
  KNOWLEDGE_FACT_NEEDS_PERSON: 403,
  KNOWLEDGE_ARTIFACT_NOT_GROUNDED: 409,
  MCP_TOOL_NOT_APPROVED: 409,
  CLIENT_ONBOARDING_EXISTS: 409,
  CAPABILITY_UNAVAILABLE: 409,
  MFA_REQUIRED: 403,
  SSO_REQUIRED: 403,
  SSO_DOMAIN_NOT_VERIFIED: 409,
  SIMULATION_REQUIRED: 409,
  SIMULATION_STALE: 409,
  REVIEW_SELF_DECISION: 403,
  REVIEW_NOT_APPROVED: 409,
  GRAPH_INVALID: 400,
  DRAFT_INVALID: 400,
  OBJECT_SCHEMA_INVALID: 400,
  OBJECT_RECORD_INVALID: 400,
  PACK_INVALID: 400,
  OBJECT_TYPE_ARCHIVED: 409,
  PACK_CAPABILITY_UNREVIEWED: 409,
  PACK_NOT_ROLLBACKABLE: 409,
  OUTCOME_CHANGED: 409,
  LICENSE_NOT_VALID: 400,
  EXPORT_ALREADY_RUNNING: 409,
  EXPORT_NOT_READY: 409,
  EXPORT_SUPERSEDED: 410,
  IMPORT_TARGET_NOT_EMPTY: 409,
  IMPORT_ALREADY_USED: 409,
  IMPORTED_PERSON_ALREADY_LINKED: 409,
  BILLING_NOT_ENABLED: 409,
  RATE_CARD_NOT_APPROVED: 409,
  PLAN_NOT_AVAILABLE: 409,
  SUBSCRIPTION_EXISTS: 409,
  NO_SUBSCRIPTION: 409,
  QUOTE_CHANGED: 409,
  TOP_UP_NOT_ALLOWED: 409,
  TAX_TREATMENT_MISSING: 409,
  TAX_PROVIDER_UNAVAILABLE: 503,
  INVOICE_NOT_PAYABLE: 409,
  PAYMENT_NOT_RESOLVABLE: 409,
  PAYMENT_DOES_NOT_MATCH: 409,
  PAYMENT_REFERENCE_USED: 409,
  PAYMENT_UNDER_WAY: 409,
  PAYMENT_PROCESSOR_NOT_CONFIGURED: 409,
  TENANT_READ_ONLY: 403,
  TENANT_SUSPENDED: 403,
  LEGAL_HOLD_ACTIVE: 409,
  OBJECT_DELETE_UNCONFIRMED: 409,
  OBJECT_DELETE_IN_PROGRESS: 409,
  RETENTION_BASIS_REQUIRED: 400,
  OFFBOARDING_IN_PROGRESS: 409,
  OFFBOARDING_NOT_CANCELLABLE: 409,
  OFFBOARDING_CONFIRMATION_MISMATCH: 400,
  BREAK_GLASS_DISABLED: 409,
  BREAK_GLASS_NOT_AUTHORIZABLE: 409,
  OAUTH_STATE_INVALID: 400,
  OAUTH_DENIED: 409,
  OAUTH_EXPIRED: 409,
  OAUTH_EXCHANGE_FAILED: 409,
  OAUTH_SCOPES_INSUFFICIENT: 409,
  OAUTH_CLIENT_NOT_CONFIGURED: 409,
  OAUTH_CAPABILITY_UNAVAILABLE: 400,
  MEMBER_CAPABILITY_NOT_ALLOWED: 403,
  DIRECTORY_TEAM_READ_ONLY: 409,
  RECORD_VERSION_REQUIRED: 409,
  RECORD_VERSION_STALE: 409,
  CONNECTION_SCOPE_MISSING: 409,
  MEETINGS_NOT_ENABLED: 409,
  CONSENT_INCOMPLETE: 409,
  CONSENT_NOT_YOURS: 403,
  CONSENT_NOTICE_NOT_CURRENT: 409,
  PROVIDER_NOT_APPROVED: 409,
  PROVIDER_APPROVAL_EXPIRED: 409,
  CLASSIFICATION_NOT_ALLOWED: 409,
  MEETING_PURGED: 409,
  MEETING_NOTES_REQUIRED: 409,
  MEETING_PARTICIPANTS_FROZEN: 409,
  PROPOSAL_ALREADY_DECIDED: 409,
  FEATURE_NOT_ENABLED: 409,
  SKILL_NAME_TAKEN: 409,
  SKILL_SIGNER_KEY_INVALID: 400,
  SKILL_SIGNER_EXISTS: 409,
  SKILL_BUNDLE_TOO_LARGE: 413,
  SKILL_UPLOAD_PENDING: 409,
  SKILL_VERSION_NOT_PUBLISHABLE: 409,
  SKILL_PUBLISH_SAME_PERSON: 403,
  SKILL_VERSION_NOT_USABLE: 409,
  AGENT_LINK_UNAVAILABLE: 409,
  SANDBOX_INPUT_TOO_LARGE: 413,
  SANDBOX_CLASSIFICATION_NOT_ALLOWED: 403,
  SANDBOX_RUN_NOT_CANCELLABLE: 409,
  MARKETPLACE_PUBLISHER_REQUIRED: 409,
  MARKETPLACE_PUBLISHER_EXISTS: 409,
  MARKETPLACE_NOT_PUBLIC: 409,
  MARKETPLACE_VERSION_NOT_SUBMITTABLE: 409,
  MARKETPLACE_SUBMISSION_NOT_WITHDRAWABLE: 409,
  MARKETPLACE_LISTING_NOT_AVAILABLE: 409,
  MARKETPLACE_ALREADY_INSTALLED: 409,
  FEDERATION_NOT_AVAILABLE: 404,
  FEDERATION_DISABLED: 409,
  FEDERATION_OPEN_GRANTS: 409,
  FEDERATION_INVITATION_ALREADY_ISSUED: 409,
  FEDERATION_INVITATION_INVALID: 400,
  FEDERATION_TERMS_CHANGED: 409,
  FEDERATION_GRANT_NOT_OPEN: 409,
  FEDERATION_KIND_NOT_ALLOWED: 403,
  FEDERATION_CLASSIFICATION_TOO_HIGH: 403,
  FEDERATION_ITEM_NOT_WITHDRAWABLE: 409,
  RESIDENCY_REGION_NOT_OFFERED: 409,
  RESIDENCY_DENIED: 403,
  TENANCY_SINGLE_ORGANIZATION: 403,
  CLIENT_HAS_OPEN_WORK: 409,
  PROJECT_HAS_OPEN_WORK: 409,
  CLIENT_ARCHIVED: 409,
  PROJECT_ARCHIVED: 409,
  ACCESS_CHANGE_UNCONFIRMED: 409,
  MANAGER_CYCLE: 409,
  DIRECTORY_TURNED_OFF: 409,
  PLAN_MEMBER_LIMIT: 409,
};

/**
 * How many links of an error's cause chain pgCode reads, starting at error.cause. Drizzle puts
 * PostgreSQL's own error one link down (DrizzleQueryError's cause), and a transaction helper or the
 * application may wrap that wrapper once or twice more before a caller sees it: five links cover the
 * deepest of those with room to spare, and the bound keeps the walk finite on a cyclic or very long chain.
 */
export const PG_CAUSE_DEPTH = 5;

/**
 * A SQLSTATE: five digits or upper-case letters, PostgreSQL's own (55P03) and Ensemus's raised ones
 * (EN850) alike. An AppError's own code (TENANT_BUSY) never has this shape.
 */
const SQLSTATE = /^[0-9A-Z]{5}$/;

/**
 * Reads the Postgres error code below the wrapper Drizzle adds: the first SQLSTATE found walking down the
 * cause chain from error.cause, at most PG_CAUSE_DEPTH links. The error itself is never read, so a thrown
 * error's own code is never taken for PostgreSQL's, and neither is the code of an AppError anywhere in the
 * chain. Drizzle's own shape, PostgreSQL's error as error.cause, reads exactly as it always has.
 */
export function pgCode(error: unknown): string | undefined {
  let link: unknown = error;
  for (let depth = 0; depth < PG_CAUSE_DEPTH; depth++) {
    if (!link || typeof link !== 'object') return undefined;
    link = (link as { cause?: unknown }).cause;
    if (!link || typeof link !== 'object' || link instanceof AppError) continue;
    const code = (link as { code?: unknown }).code;
    if (typeof code === 'string' && SQLSTATE.test(code)) return code;
  }
  return undefined;
}

/**
 * PostgreSQL's lock_not_available: a NOWAIT row lock, or a statement past its lock_timeout, found a row
 * held by another transaction, and the transaction that asked was rolled back whole. The usual holder is
 * a background purge in the same tenant: a record or source purge holds the tenant's organization row
 * FOR NO KEY UPDATE NOWAIT (0514-0516), and the erasure birth fence takes that row FOR SHARE NOWAIT on
 * every insert it guards (0508, 0533), so such an insert is refused at once instead of waiting.
 */
export const LOCK_NOT_AVAILABLE = '55P03';

/** How long a caller refused as TENANT_BUSY is asked to wait before it sends the same request again. */
export const TENANT_BUSY_RETRY_AFTER_SECONDS = 1;

/** The same for RESTORE_PENDING: as long as the addresses of rules and webhooks ask a sender to wait. */
export const RESTORE_PENDING_RETRY_AFTER_SECONDS = 30;

/**
 * Refusals after which the identical request can be sent again: it did nothing, and what stood in its
 * way ends without the caller doing anything. Every other refusal needs the caller to change something.
 */
export const RETRYABLE_CODES: ReadonlySet<string> = new Set<ErrorCode>([
  'RESTORE_PENDING',
  'TENANT_BUSY',
]);

/**
 * Lock contention as the refusal a person is told: the tenant is busy, nothing was changed, and the same
 * request can be sent again. It is never a version conflict, because nothing the caller read has changed.
 * The lock refusal is found however deeply it is wrapped, within PG_CAUSE_DEPTH links (pgCode).
 */
export function busyFromDatabase(error: unknown): AppError | null {
  return pgCode(error) === LOCK_NOT_AVAILABLE ? new AppError('TENANT_BUSY') : null;
}

/**
 * What PostgreSQL refused below the application, as what a person is told (ADR-032 D5, D6). A write in a
 * tenant that is not served in full, and a deletion under a legal hold, reach here from any path at all,
 * and so does a write refused because a purge in the same tenant held a row it needed (TENANT_BUSY).
 */
export function refusalFromDatabase(error: unknown): AppError | null {
  const code = pgCode(error);
  const busy = busyFromDatabase(error);
  if (busy) return busy;
  if (code === '25006') return new AppError('TENANT_READ_ONLY');
  if (code === 'EN850') return new AppError('OBJECT_DELETE_UNCONFIRMED');
  if (code === 'EN851') return new AppError('OBJECT_DELETE_IN_PROGRESS');
  if (code === 'EN804') return new AppError('LEGAL_HOLD_ACTIVE');
  return null;
}
