// What the approvals inbox says about each kind of decision, and where the decision is made. Pure, so the
// words can be tested. It never decides anything: each link opens the page that already does.
import type { DecidedItem, DecisionKind, WaitingDecision } from '@ensemus/application/decisions';
import { ENGLISH, phrase, phrases, type Text } from './text';

const TOOL_WORDS: Record<string, string> = phrases({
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
});

const MODEL_USE_WORDS: Record<string, string> = phrases({
  embed: 'search indexing',
  rerank: 'ordering search results',
  answer: 'answering questions',
  document_embed: 'indexing documents',
  query: 'searching by meaning',
  agent_context: 'finding evidence for assistants',
});
const modelUse = (subject: string | null, t: Text) =>
  t(MODEL_USE_WORDS[subject ?? ''] ?? phrase('company knowledge'));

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
export function decisionTitle(item: Described, t: Text = ENGLISH): string {
  if (item.kind === 'support_access') return t('Support asks to look at something in your company');
  if (item.kind === 'model_use')
    return item.title ?? t('A model for {use}', { use: modelUse(item.subject, t) });
  if (item.title) return item.title;
  return item.kind === 'company_fact'
    ? t('A company fact')
    : item.kind === 'publish_review'
      ? t('An unnamed draft')
      : t('A piece of work');
}

/** What is being asked. */
export function decisionAsk(item: Described, t: Text = ENGLISH): string {
  switch (item.kind) {
    case 'work_approval':
      return t(TOOL_WORDS[item.subject ?? ''] ?? phrase('A proposed action'));
    case 'publish_review':
      return item.subject === 'process_draft'
        ? t('Review a workflow before it is published')
        : t('Review an assistant before it is published');
    case 'pack_permissions':
      return t('Decide what a department pack may do');
    case 'company_fact':
      return item.subject === 'disputed'
        ? t('Check a fact someone questioned')
        : t('Check a fact before it is trusted');
    case 'model_use':
      return t('Let this model be used for {use}', { use: modelUse(item.subject, t) });
    case 'support_access':
      return t('Agree or refuse. They asked for {minutes} minutes', {
        minutes: item.subject ?? t('a few'),
      });
  }
}

/** Who wants to know, as far as the record says. */
export function askedBy(item: WaitingDecision, t: Text = ENGLISH): string {
  if (item.kind === 'support_access') return t('Asked by Ensemus support');
  if (item.kind === 'company_fact' && !item.askedByMembershipId)
    return t('Proposed by an assistant');
  if (!item.askedByMembershipId) return t('Asked by Ensemus, as part of the plan');
  const who = item.askedByName ?? t('someone no longer here');
  if (item.kind === 'company_fact') return t('Proposed by {who}', { who });
  if (item.kind === 'model_use') return t('Tested by {who}', { who });
  return item.kind === 'work_approval' && item.subject !== 'work.review'
    ? t('An assistant asked, for {who}', { who })
    : t('Asked by {who}', { who });
}

const OUTCOME: Record<string, { words: string; status: string }> = phrases({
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
});

/** What happened, and who did it, in one line. Nobody is named when nobody decided. */
export function decidedLine(item: DecidedItem, me: string, t: Text = ENGLISH): string {
  const words = t(OUTCOME[item.outcome]?.words ?? phrase('Settled'));
  if (!item.decidedByMembershipId) return words;
  return t('{words} by {who}', {
    words,
    who:
      item.decidedByMembershipId === me
        ? t('you', undefined, 'by')
        : (item.decidedByName ?? t('someone no longer here')),
  });
}

export const outcomeStatus = (outcome: string) => OUTCOME[outcome]?.status ?? 'closed';
