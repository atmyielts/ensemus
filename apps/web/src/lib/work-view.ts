// Which sentence the work pages say, kept apart from the pages so each choice can be tested.
import {
  allowedTransitions,
  isApprovalOnlyTransition,
  MAX_FILE_BYTES,
  unmetCriteria,
  type CompletionCriterion,
  type CompletionEvidence,
  type WorkState,
} from '@ensemus/domain/work-unit';
import { FILE_TOO_LARGE } from './messages';
import { ENGLISH, phrase, phrases, type Text } from './text';

/** What each status is called in a list or a filter. The same words as its badge. */
export const WORK_STATUS_LABEL: Record<WorkState, string> = phrases({
  queued: 'Waiting to start',
  ready: 'Ready',
  running: 'In progress',
  blocked: 'Blocked',
  awaiting_approval: 'Waiting for approval',
  verifying: 'Checking',
  completed: 'Done',
  failed: 'Failed',
  cancelled: 'Stopped',
});

const MOVE_LABEL: Partial<Record<WorkState, string>> = phrases({
  ready: 'Mark ready',
  running: 'Start',
  blocked: 'Mark blocked',
  verifying: 'Send for checking',
  completed: 'Mark done',
  failed: 'Mark failed',
});

/** What pressing the button for a move is called, from where the work stands now. */
export function moveLabel(from: WorkState, to: WorkState, noEvidenceAsked: boolean) {
  if (to === 'running' && from === 'verifying') return phrase('Back to in progress');
  if (to === 'completed' && noEvidenceAsked) return phrase('Confirm this is done');
  return MOVE_LABEL[to];
}

/**
 * The status changes worth offering, wherever they are offered. The service decides again when one is
 * pressed. Stopping is left out, because it is for good and asks why first.
 */
export function offeredMoves(
  status: WorkState,
  facts: {
    criteria: readonly CompletionCriterion[];
    evidence: CompletionEvidence;
    isOwner: boolean;
    isHeldUp: boolean;
  },
): WorkState[] {
  const unmet = unmetCriteria(facts.criteria, facts.evidence).length;
  return allowedTransitions(status).filter(
    (to) =>
      // Only a decision on the approval releases work that is waiting for one.
      !isApprovalOnlyTransition(status, to) &&
      to !== 'cancelled' &&
      !(to === 'completed' && unmet > 0) &&
      // With nothing to check, only the person who answers for the work can say it is done.
      !(to === 'completed' && facts.criteria.length === 0 && !facts.isOwner) &&
      !(to === 'ready' && facts.isHeldUp),
  );
}

/**
 * The whole way in one press (ADR-080), for the ordinary case where nothing stands between here and there. A
 * plan is left out, because starting by hand would put it aside without saying so, and so is an open review.
 */
export function straightMoves(
  status: WorkState,
  facts: Parameters<typeof offeredMoves>[1] & { hasPlan: boolean; isUnderReview: boolean },
): { start: boolean; done: boolean } {
  if (facts.isHeldUp || facts.isUnderReview || facts.hasPlan) return { start: false, done: false };
  const maySayDone = facts.criteria.length > 0 || facts.isOwner;
  return {
    start: status === 'queued' || status === 'blocked',
    done:
      ['queued', 'blocked', 'ready', 'running'].includes(status) &&
      maySayDone &&
      unmetCriteria(facts.criteria, facts.evidence).length === 0,
  };
}

/** Who actually does the work, in words true of where it stands now. Null when a notice covers it. */
export function planNote(
  status: WorkState,
  plan: { hasPlan: boolean; planHolds: boolean; runRequested: boolean },
): string | null {
  if (!plan.hasPlan) return phrase('People do this work and say here how it is going.');
  if (plan.planHolds) {
    return phrase(
      'The plan is running. It does not mark this work done: a person does that once the evidence is in place.',
    );
  }
  switch (status) {
    case 'queued':
      return phrase('A plan is attached. It only starts when someone presses Run the plan.');
    case 'ready':
      return plan.runRequested
        ? null
        : phrase('A plan is attached. It only starts when someone presses Run the plan.');
    case 'blocked':
      return phrase('A plan is attached. It can only start once this is ready again.');
    case 'running':
      return phrase(
        'A plan is attached, but this was started by hand, so people do this work and update its status.',
      );
    default:
      return phrase(
        'A plan is attached, and it does not mark work done. A person does that once the evidence is in place.',
      );
  }
}

/** The one line under Home's greeting: how much needs this person, in words, never "0 things". */
export function homeSummary(facts: {
  needsYou: number;
  moreNeedYou: boolean;
  onWork: boolean;
}): string {
  if (facts.needsYou === 0) {
    return facts.onWork
      ? 'Nothing needs you right now. Here is what you are on.'
      : 'Nothing is waiting for you yet.';
  }
  if (facts.moreNeedYou) return `More than ${facts.needsYou} things need you today.`;
  return facts.needsYou === 1
    ? 'One thing needs you today.'
    : `${facts.needsYou} things need you today.`;
}

/** What Home says under Your work. It only says everything is listed when nothing was left out. */
export function homeListNotes(facts: {
  shown: boolean;
  workHasMore: boolean;
  attentionHasMore: boolean;
}): { allListed: string | null; more: string | null } {
  if (facts.workHasMore || facts.attentionHasMore) {
    return {
      allListed: null,
      more: facts.shown
        ? 'These are the most urgent.'
        : 'The most urgent are listed above, and there is more.',
    };
  }
  return { allListed: facts.shown ? null : 'Everything you are on is listed above.', more: null };
}

/** What "done" means for a piece of work, as one plain sentence. */
export function doneWhenSentence(
  criteria: readonly CompletionCriterion[],
  t: Text = ENGLISH,
): string {
  if (criteria.length === 0) return t('Owner confirms');
  const joined = t.list(criteria.map((criterion) => t(DONE_WHEN[criterion.kind])));
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

const DONE_WHEN: Record<CompletionCriterion['kind'], string> = phrases({
  artifact_exists: 'a file is attached',
  reviewer_approved: 'a reviewer approves',
  external_receipt: 'the outside system confirms it',
});

/** How a work list says where its "done when" checks stand, by the same rule the work's page uses. */
export function evidenceSummary(
  status: WorkState,
  criteria: readonly CompletionCriterion[],
  evidence: CompletionEvidence,
  t: Text = ENGLISH,
): { text: string; tone: 'attention' | 'done' | null } {
  if (criteria.length === 0) return { text: t('Owner confirms'), tone: null };
  // A review can run out after the work is done. Finishing needed the evidence, so it was there then.
  if (status === 'completed') return { text: t('Met when done'), tone: 'done' };
  const missing = unmetCriteria(criteria, evidence).length;
  return missing === 0
    ? { text: t('In place'), tone: 'done' }
    : {
        text: t('{missing} of {total} still needed', { missing, total: criteria.length }),
        tone: 'attention',
      };
}

/**
 * The name of the draft for why finished work should go round again. It belongs to this arrival at
 * this status, so text sent earlier is never offered as the next decision, and it stays the same while
 * only other things change, so a refused reopen keeps what was typed.
 */
export function reopenDraftName(
  status: WorkState,
  history: ReadonlyArray<{ id: string; toStatus: string }>,
  version: number,
): string {
  const arrival = history.find((entry) => entry.toStatus === status);
  return arrival ? `reopen-${arrival.id}` : `reopen-v${version}`;
}

/** Why the browser will not send this file, or null when it can. */
export function fileRefusal(size: number): string | null {
  return size > MAX_FILE_BYTES ? FILE_TOO_LARGE : null;
}
