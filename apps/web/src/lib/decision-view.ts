// What the approvals inbox says about each kind of decision, and where the decision is made. Pure, so the
// words can be tested. It never decides anything: each link opens the page that already does.
import type { DecidedItem, DecisionKind, WaitingDecision } from '@ensemus/application/decisions';

const TOOL_WORDS: Record<string, string> = {
  'work.review': 'Review this work',
  'email.send': 'Send an email',
  'gmail.send': 'Send an email from Gmail',
  'gmail.create_draft': 'Save a draft in Gmail',
  'outlook.send': 'Send an email from Outlook',
  'outlook.create_draft': 'Save a draft in Outlook',
  'calendar.create_event': 'Create a calendar event',
  'calendar.update_event': 'Change a calendar event',
  'drive.create_file': 'Create a file in Google Drive',
  'onedrive.create_file': 'Create a file in OneDrive',
  'docs.edit': 'Edit a Google document',
  'sheets.write_range': 'Write cells in a Google sheet',
  'excel.write_range': 'Write cells in an Excel workbook',
  'teams.post_message': 'Post a message in a Teams channel',
};

const MODEL_USE_WORDS: Record<string, string> = {
  embed: 'search indexing',
  rerank: 'ordering search results',
  answer: 'answering questions',
  document_embed: 'indexing documents',
  query: 'searching by meaning',
  agent_context: 'finding evidence for assistants',
};

type Described = { kind: DecisionKind; title: string | null; subject: string | null };

/** The page that makes this decision. Two kinds are decided from a list, so they open that list. */
export function decisionHref(base: string, item: { kind: DecisionKind; id: string }): string {
  switch (item.kind) {
    case 'work_approval':
      return `${base}/approvals/${item.id}`;
    case 'publish_review':
      return `${base}/studio/reviews/${item.id}`;
    case 'pack_permissions':
      return `${base}/packs/installations/${item.id}`;
    case 'company_fact':
      return `${base}/knowledge/facts/${item.id}`;
    case 'model_use':
      return `${base}/settings/models/workloads`;
    case 'support_access':
      return `${base}/account/break-glass`;
  }
}

/** What it is about. */
export function decisionTitle(item: Described): string {
  if (item.kind === 'support_access') return 'Support asks to look at something in your company';
  if (item.kind === 'model_use')
    return (
      item.title ?? `A model for ${MODEL_USE_WORDS[item.subject ?? ''] ?? 'company knowledge'}`
    );
  if (item.title) return item.title;
  return item.kind === 'company_fact'
    ? 'A company fact'
    : item.kind === 'publish_review'
      ? 'An unnamed draft'
      : 'A piece of work';
}

/** What is being asked. */
export function decisionAsk(item: Described): string {
  switch (item.kind) {
    case 'work_approval':
      return TOOL_WORDS[item.subject ?? ''] ?? 'A proposed action';
    case 'publish_review':
      return item.subject === 'process_draft'
        ? 'Review a workflow before it is published'
        : 'Review an assistant before it is published';
    case 'pack_permissions':
      return 'Decide what a department pack may do';
    case 'company_fact':
      return item.subject === 'disputed'
        ? 'Check a fact someone questioned'
        : 'Check a fact before it is trusted';
    case 'model_use':
      return `Let this model be used for ${MODEL_USE_WORDS[item.subject ?? ''] ?? 'company knowledge'}`;
    case 'support_access':
      return `Agree or refuse. They asked for ${item.subject ?? 'a few'} minutes`;
  }
}

/** Who wants to know, as far as the record says. */
export function askedBy(item: WaitingDecision): string {
  if (item.kind === 'support_access') return 'Asked by Ensemus support';
  if (item.kind === 'company_fact' && !item.askedByMembershipId) return 'Proposed by an assistant';
  if (!item.askedByMembershipId) return 'Asked by Ensemus, as part of the plan';
  const who = item.askedByName ?? 'someone no longer here';
  if (item.kind === 'company_fact') return `Proposed by ${who}`;
  if (item.kind === 'model_use') return `Tested by ${who}`;
  return item.kind === 'work_approval' && item.subject !== 'work.review'
    ? `An assistant asked, for ${who}`
    : `Asked by ${who}`;
}

const OUTCOME: Record<string, { words: string; status: string }> = {
  approved: { words: 'Approved', status: 'approved' },
  published: { words: 'Approved and published', status: 'published' },
  partly_approved: { words: 'Partly allowed', status: 'approved' },
  verified: { words: 'Confirmed', status: 'verified' },
  denied: { words: 'Denied', status: 'denied' },
  rejected: { words: 'Turned down', status: 'rejected' },
  disputed: { words: 'Questioned again', status: 'disputed' },
  superseded: { words: 'Replaced since', status: 'superseded' },
  revoked: { words: 'Approved, then ended', status: 'revoked' },
  expired: { words: 'Ran out of time', status: 'expired' },
  closed: { words: 'Closed without a decision', status: 'closed' },
};

/** What happened, and who did it, in one line. Nobody is named when nobody decided. */
export function decidedLine(item: DecidedItem, me: string): string {
  const words = OUTCOME[item.outcome]?.words ?? 'Settled';
  if (!item.decidedByMembershipId) return words;
  return `${words} by ${item.decidedByMembershipId === me ? 'you' : (item.decidedByName ?? 'someone no longer here')}`;
}

export const outcomeStatus = (outcome: string) => OUTCOME[outcome]?.status ?? 'closed';
