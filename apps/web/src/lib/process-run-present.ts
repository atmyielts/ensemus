import type { ProcessRunView } from '@ensemus/application/process-runs';
import { usdTextFromMicros } from '@ensemus/domain/agent-draft';
import { ENGLISH, phrase, phrases, type Text } from './text';
export const runStatusNames = phrases({
  queued: 'Waiting to start',
  running: 'In progress',
  waiting: 'Waiting for the next step',
  completed: 'Done',
  failed: 'Needs attention',
  cancelled: 'Stopped',
} as const);
export const stepKindNames = phrases({
  work_item: 'Work for a person',
  agent_task: 'Assistant task',
  human_approval: 'A person decides',
  external_action: 'Outside action',
  evidence_check: 'Evidence check',
} as const);
const codes: Record<string, string> = phrases({
  STOP_REQUESTED:
    'A person requested a stop. The worker will stop further steps; an outside action already in progress may need reconciliation.',
  ROOT_CONFIRMATION_REQUIRED:
    'Every step is recorded as done. Open the workflow work and confirm its completion as the accountable owner.',
  WORK_CONFIRMATION_REQUIRED:
    'The result is recorded, but the accountable owner still needs to confirm this task in Work.',
  DETAILS_NEEDED:
    'A person must write the proposed email. The saved reviewer rule selects a currently eligible independent approver.',
  REVIEWER_NEEDED:
    'Name an eligible reviewer on the workflow work before this step can ask for a decision.',
  MANAGER_NEEDED:
    'The person who started this has no manager set. Someone who manages members can choose one on that person’s page, and this step then asks them.',
  MANAGER_LEFT:
    'The manager of the person who started this is no longer active here. Someone who manages members can choose a new one on that person’s page, and this step then asks them.',
  MANAGER_LEFT_UNDECIDED:
    'The manager who was asked left before deciding, so the workflow stopped. Set a new manager for the person who started it, then start it again.',
  APPROVER_UNAVAILABLE: 'No eligible independent approver is available for this step.',
  EVIDENCE_MISSING: 'The required file, decision or delivery receipt has not been verified.',
  APPROVAL_PROOF_MISSING: 'The recorded approval cannot currently be verified for this exact step.',
  RECEIPT_PROOF_MISSING:
    'A sent status alone does not establish delivery. The exact action receipt is still required.',
  EXTERNAL_ACTION_UNKNOWN:
    'Delivery is uncertain. Open the outside action for reconciliation; do not send it again.',
  STEP_PROOF_CHANGED:
    'Evidence or access for a completed step changed. The workflow stopped before relying on it for another effect.',
  TOOL_NOT_CONNECTED: 'This outside tool has no active supported connection.',
  AGENT_NOT_PUBLISHED: 'The selected assistant has no current eligible publication.',
  STARTER_INACTIVE: 'The person who started the workflow is no longer active here.',
  WORK_CHANGED: 'The workflow work changed in a way this saved definition cannot use.',
  ROOT_STOPPED: 'The workflow work was stopped.',
  SPEC_HASH_MISMATCH: 'The stored definition does not match its recorded snapshot.',
  ADVANCE_FAILED:
    'The worker could not continue. Check the underlying work and operational status before starting another workflow.',
  NEEDS_EMAIL_CONNECTOR: 'An active supported email connection is required.',
  NEEDS_ACCOUNTING_CONNECTOR:
    'The accounting connector required by this workflow is not available here.',
  NEEDS_MEETING_NOTES: 'The meeting notes input required by this workflow is not available here.',
});
export function runCodeText(code: string | null, t: Text = ENGLISH) {
  return code === null
    ? null
    : t(codes[code] ?? phrase('This step needs attention. Open its work for the current details.'));
}
export function runCostText(cost: ProcessRunView['cost'], t: Text = ENGLISH) {
  if (cost === null) return t('Cost is not measured or is not available to you.');
  const dollars = usdTextFromMicros(cost.costMicros);
  const amount = t.language === 'en' ? dollars : dollars.replace('.', ',');
  return cost.isEstimate
    ? t(
        'Estimate from available recorded entries: USD {amount}. This covers the available work cost entries; it is not a price promise.',
        { amount },
      )
    : t(
        'Recorded cost: USD {amount}. This covers the available work cost entries; it is not a price promise.',
        { amount },
      );
}
export const liveRun = (status: ProcessRunView['status']) =>
  !['completed', 'failed', 'cancelled'].includes(status);
export function stepStatusText(status: ProcessRunView['steps'][number]['status']) {
  return phrases({
    pending: 'Not started',
    ready: 'Ready for the worker',
    waiting: 'Waiting',
    done: 'Done',
    failed: 'Needs attention',
    skipped: 'Not performed',
  })[status];
}
/** "Waits for" and the steps before this one, or that it is the first. */
export function stepOrderText(
  after: readonly string[],
  steps: readonly { key: string; label: string }[],
  t: Text = ENGLISH,
) {
  if (!after.length) return t('First step');
  const names = after.map((key) => {
    const label = steps.find((before) => before.key === key)?.label;
    return label === undefined ? t('a step that is no longer listed') : readyMadeText(label, t);
  });
  return t('Waits for {steps}', { steps: names.join('; ') });
}

const READY_MADE: ReadonlySet<string> = new Set(
  phrases([
    'Client status update',
    'A client asks how things stand. Someone gathers the evidence, drafts the update, a second person reviews it, and it is sent only after its own approval.',
    'Gather the evidence',
    'Draft the update',
    'Review the update',
    'Send the update',
    'Confirm it was sent',
    'Meeting actions',
    'Turns a meeting summary into actions, each with an owner and a due date, and closes when a reviewer has checked they were done.',
    'Bring in the meeting summary',
    'List the actions',
    'Give each action an owner',
    'Track the due dates',
    'Check the actions were done',
    'Confirm a reviewer checked',
    'Project invoice handoff',
    'When a project finishes, its deliverables are reviewed and handed to finance, and an invoice draft is asked for in the accounting system. It is a draft, and nothing here finalizes an invoice.',
    'Attach the deliverables',
    'Review the deliverables',
    'Hand over to finance',
    'Approve asking for the invoice draft',
    'Ask for an invoice draft in the accounting system',
    'New employee onboarding',
    'Shares the policy pack, sets first tasks, files an access request for someone to approve, and finishes with the checklist. No access is granted by this workflow.',
    'Share the policy pack',
    'Set the first tasks',
    'File the access request',
    'Approve the access request',
    'Complete the onboarding checklist',
    'Attach the finished checklist',
  ]),
);
/** The names and steps of the workflows that come with Ensemus. Words anyone else wrote stay as they are. */
export const readyMadeText = (words: string, t: Text = ENGLISH) =>
  READY_MADE.has(words) ? t(words) : words;
