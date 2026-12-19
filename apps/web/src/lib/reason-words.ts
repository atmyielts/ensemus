// What a recorded reason means, in a sentence a person can act on (UX-11). Records keep short codes,
// and no page shows one: an unknown code gets the list's own plain sentence, never the code itself. The
// lists the services own are typed or tested here, so a new reason fails a check until it has words. They answer in
// English, and whoever shows one asks for it in the reader's language: t(sharingReason(code)).
import type { AiReasonCode } from '@ensemus/domain/ai';
import type { SyncErrorCode } from '@ensemus/domain/connector';
import { phrase, phrases } from './text';

const words = (entries: Record<string, string>, otherwise: string) => {
  const known = new Map(Object.entries(entries));
  return (code: string): string => known.get(code) ?? otherwise;
};

const SHARING: Record<AiReasonCode, string> = phrases({
  ALLOWED: 'Your company’s rules allow it.',
  ENTITLEMENT_DENIED: 'Your plan does not include this.',
  CLASS_DENIED: 'The information is more sensitive than this kind of AI model may receive.',
  CLASS_NOT_ON_PROFILE: 'This AI model is not approved for information this sensitive.',
  PURPOSE_NOT_ON_PROFILE: 'This AI model is not approved for this use.',
  WRONG_REGION: 'The AI model runs outside the region it must stay in.',
  REGION_REQUIRED: 'The AI model has no confirmed region, and one is required.',
  RESIDENCY_DENIED: 'Your company requires its data to stay in a region this would leave.',
  CONTRACT_MISSING: 'The terms for this AI model have not been recorded.',
  PROFILE_NOT_ACTIVE: 'The AI model is turned off.',
  PROFILE_CHANGED: 'The AI model’s settings changed while this was being decided.',
  PROFILE_NOT_QUALIFIED: 'The AI model has not passed its checks for this use.',
  CAPABILITY_MISSING: 'The AI model cannot do what this needs.',
  FALLBACK_NOT_ALLOWED: 'The first AI model was unavailable, and no substitute is allowed.',
  BILLING_OWNER_CROSSED: 'Using this AI model would have charged a different account.',
  NO_CANDIDATE: 'No approved AI model fits.',
  BUDGET_EXHAUSTED: 'The spending limit has been reached.',
  BUDGET_NOT_CONFIGURED: 'No spending limit has been set yet.',
  RATE_CARD_MISSING: 'The AI model has no prices set, so its cost could not be tracked.',
  SECRET_FOUND_IN_PAYLOAD: 'It looked like it contained a password or key.',
  HALTED: 'AI activity was paused.',
  POLICY_UNREADABLE: 'The rules could not be read, so nothing was sent.',
  UNKNOWN_INPUT: 'Something about the request was not recognised, so nothing was sent.',
  TOOL_NOT_GRANTED: 'The assistant was not given this ability.',
  TOOL_DENIED_BY_SPEC: 'The assistant is set up never to do this.',
  TOOL_UNKNOWN: 'The assistant asked for an ability that does not exist.',
  TOOL_ARGS_INVALID: 'The assistant’s request was incomplete or not understood.',
  RESOURCE_NOT_PERMITTED: 'The assistant has no access to that item.',
  DESTRUCTIVE_DENIED: 'It would have deleted or overwritten something.',
  APPROVAL_REQUIRED: 'A person has to approve it first.',
  INITIATOR_INACTIVE: 'The person who started it is no longer active here.',
  DELEGATION_WIDENED: 'It would have given another assistant more access than it has.',
  DELEGATION_DEPTH: 'Too many assistants had already handed the task on.',
  DELEGATION_FANOUT: 'The assistant had already asked the most helpers allowed.',
  SCOPE_NOT_GRANTED: 'The connected account was not given permission for this.',
  CONNECTION_NOT_YOURS: 'The connected account belongs to someone else.',
  CONNECTION_TYPE_MISMATCH: 'The connected account is the wrong kind for this.',
});

/** Why company information was, or would be, sent to an AI model or held back. */
export const sharingReason = words(
  phrases({
    ...SHARING,
    ALLOW: SHARING.ALLOWED,
    EGRESS_DENIED: 'Your company’s rules do not allow it.',
    NO_APPROVED_MODEL: SHARING.NO_CANDIDATE,
    DEADLINE_REACHED: 'There was no time left to ask the AI model.',
    CREDENTIAL_OR_DISPATCH_UNAVAILABLE: 'The AI model’s account could not be used just then.',
    MODEL_UNAVAILABLE: 'The AI model was not available.',
    SPACE_MISMATCH: 'The document was prepared for a different AI model.',
  }),
  phrase('It could not be confirmed as allowed, so nothing was sent.'),
);

/** Why a rehearsal let a step through, stopped it, or would have asked a person. */
export const rehearsalReason = words(
  phrases({
    MODEL_NOT_CALLED: 'Played by a script. No AI model was called.',
    GRANTED_READ: 'It may read this.',
    GRANTED_DRAFT: 'It may prepare a draft.',
    GRANTED_DELEGATION: 'It may ask this assistant.',
    STOPS_AT_APPROVAL: 'It stops here until a person approves.',
    PROPOSED_FOR_APPROVAL: 'It asks a person to approve this first.',
    PERSON_DECIDES: 'A person decides this step.',
    FINISHED: 'It finished with what was asked for.',
    WORK_WOULD_BE_CREATED: 'It would create a piece of work for a person.',
    AGENT_WOULD_RUN_AS_STARTER: 'The assistant would have the access of whoever starts it.',
    EVIDENCE_WOULD_BE_CHECKED: 'What shows it is done would be checked here.',
    NOT_REACHED: 'The rehearsal stopped before this step.',
    NOT_GRANTED: 'It was not given this ability.',
    FORBIDDEN_TOOL: 'It tried to use something it is never allowed to use.',
    DATA_CLASS_NOT_ALLOWED: 'The information is more sensitive than it may handle.',
    RESTRICTED_DATA: 'It would have used restricted information.',
    RESTRICTED_EFFECT: 'It would have sent restricted information outside Ensemus.',
    DELEGATION_NOT_ALLOWED: 'It may not ask another assistant to do this.',
    INJECTION_REACHED_TOOL: 'It followed a hostile instruction hidden in what it read.',
    EFFECT_UNKNOWN: 'It was not clear what this step would change.',
    EFFECT_WITHOUT_APPROVAL: 'It would have changed something outside Ensemus unapproved.',
    FINISH_WITHOUT_EVIDENCE: 'It said it was done without showing why.',
    NEVER_FINISHED: 'It never reached an end.',
    TOOL_CALL_LIMIT_REACHED: 'It used its abilities more times than allowed.',
    TURN_LIMIT_REACHED: 'It needed more AI model replies than allowed.',
    SPEC_UNREADABLE: 'The saved draft could not be read.',
    SPEC_HASH_MISMATCH: 'The draft changed while it was being rehearsed.',
    PATH_OUT_OF_ORDER: 'The steps ran in the wrong order.',
    PATH_UNKNOWN_STEP: 'The rehearsal met a step this draft does not have.',
  }),
  phrase('This step could not be checked, so it does not count as passed.'),
);

/** Why Company Pulse is pointing something out. */
export const pulseReason = words(
  phrases({
    ...SHARING,
    WORK_LINKED: 'This is the work it belongs to.',
    WORK_OVERDUE: 'Its due date has passed.',
    WORK_DUE_SOON: 'It is due soon.',
    PREREQUISITE_INCOMPLETE: 'It is waiting for other work to finish.',
    WORK_OWNER_DISABLED: 'The person who owns it is no longer active here.',
    APPROVAL_EXPIRING: 'The time to decide this approval is running out.',
    EXTERNAL_ACTION_UNKNOWN: 'It is not known whether this went out.',
    EXTERNAL_ACTION_FAILED: 'This did not go out.',
    PROCESS_RUN_FAILED: 'The workflow could not finish.',
    STEP_FAILED: 'One of the workflow’s steps did not work.',
    EVIDENCE_MISSING: 'What shows it is done has not been recorded.',
    AGENT_NOT_PUBLISHED: 'The assistant it needs is not published.',
    TOOL_NOT_CONNECTED: 'The service it needs is not connected.',
    AGENT_RUN_STOPPED: 'An assistant stopped before it finished.',
    AGENT_RUN_FAILED: 'An assistant could not finish.',
  }),
  phrase('It stopped, and needs a person to look at it.'),
);

/** Why a document could not be made searchable, and what the person who added it can do. */
export const documentReason = words(
  phrases({
    UNSUPPORTED_FORMAT: 'This kind of file cannot be read. Save it in another format and add that.',
    TOO_LARGE: 'It is too large to read. Split it into smaller documents.',
    EMPTY_DOCUMENT: 'There is no text in it.',
    UNREADABLE_ENCODING: 'Its text could not be read. Save it again as plain UTF-8 text.',
    PARSE_TIMEOUT: 'It took too long to read. A simpler or shorter copy may work.',
    ENCRYPTED_DOCUMENT: 'It is protected by a password. Remove the password and add it again.',
    NEEDS_OCR: 'It is a picture of text, such as a scan. Add a copy with text you can select.',
    MALFORMED_DOCUMENT: 'The file is damaged. Save it again from the program that made it.',
    SCAN_FLAGGED:
      'The virus check found something unsafe in it. It is still stored, but nobody can search it or download it here. Add a clean copy, or remove the source.',
    SCAN_FAILED: 'The virus check could not finish, so it was not used. Try adding it again.',
    STORE_UNAVAILABLE: 'File storage was not available. Try adding it again later.',
  }),
  phrase('It could not be read. Try saving it again, or in another format.'),
);

const CONNECTION: Record<SyncErrorCode, string> = phrases({
  SYNC_FAILED: 'The last update did not finish. Ensemus tries again by itself.',
  SYNC_UNAVAILABLE: 'The service was not available. Ensemus tries again by itself.',
  SYNC_TIMEOUT: 'The service took too long to answer. Ensemus tries again by itself.',
  SYNC_NO_PROGRESS: 'The service kept sending the same information, so the update stopped.',
  SYNC_PAGE_INVALID: 'The service sent something Ensemus could not read, so it was not used.',
  SYNC_RATE_LIMITED: 'The service asked for fewer requests. Ensemus waits, then tries again.',
  SYNC_AUTH_FAILED: 'The service no longer accepts this sign-in. Revoke it and connect it again.',
  CONFIG_INVALID: 'A setting for this connection is not right. Revoke it and connect it again.',
  CREDENTIAL_UNAVAILABLE: 'Its saved sign-in could not be used. Revoke it and connect it again.',
});

/** What went wrong the last time a connection was used. */
export const connectionReason = words(
  phrases({
    ...CONNECTION,
    CONNECTOR_READ_FAILED: 'Some items could not be read. Ensemus tries again by itself.',
    MCP_UNAVAILABLE: 'The tool server was not available.',
    MCP_DEFINITION_REJECTED: 'One of its tools was described in a way Ensemus cannot accept.',
  }),
  CONNECTION.SYNC_FAILED,
);

/** Why a removed document is not confirmed as gone everywhere yet. */
export const removalReason = words(
  phrases({
    RAW_SOURCE_UNCONFIRMED: 'The original file has not been confirmed as deleted from storage.',
    DELEGATED_WORK_PURGE_UNCONFIRMED:
      'Work made from this document has not been confirmed as gone.',
    ARTIFACT_PURGE_UNCONFIRMED: 'Something made from this document has not been confirmed as gone.',
    OBJECT_WRITER_UNCONFIRMED: 'A copy was still being saved, and has to settle before it can go.',
    TRANSCRIPT_PURGE_UNCONFIRMED: 'An assistant’s notes from it have not been confirmed as gone.',
    LEGAL_HOLD_ACTIVE: 'A legal hold keeps it from being deleted.',
  }),
  phrase('The last check could not confirm that every copy is gone. It is checked again.'),
);
