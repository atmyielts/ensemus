// The words around a pack's own strings. A pack says what it wants in its own voice, and these are the parts
// Ensemus says itself, so a pack cannot word its way out of them.
import { ENGLISH, phrase, phrases, type Text } from '@/lib/text';

const STATUS: Record<string, { label: string; tone: string }> = phrases({
  reviewing: { label: 'Being reviewed', tone: 'attention' },
  active: { label: 'Installed', tone: 'done' },
  superseded: { label: 'Replaced by a newer version', tone: '' },
  rolled_back: { label: 'Rolled back', tone: '' },
  cancelled: { label: 'Review cancelled', tone: '' },
});

export function PackStatusBadge({ status, t = ENGLISH }: { status: string; t?: Text }) {
  const known = STATUS[status] ?? { label: phrase('Unknown'), tone: '' };
  return <span className={`badge ${known.tone}`}>{t(known.label)}</span>;
}

export function DecisionBadge({ decision, t = ENGLISH }: { decision: string; t?: Text }) {
  if (decision === 'accepted') return <span className="badge done">{t('Accepted')}</span>;
  if (decision === 'declined') return <span className="badge">{t('Declined')}</span>;
  return <span className="badge attention">{t('Not decided')}</span>;
}

export const KIND_WORDS: Record<string, string> = phrases({
  object_type: 'A new type of record',
  agent_tool: 'A tool an assistant would use',
  data_class: 'A level of data',
  knowledge_source: 'A knowledge source',
  external_effect: 'An action outside your organization',
});

const CLASS_WORDS: Record<string, string> = phrases({
  read_only: 'Here, this tool only reads.',
  draft_only: 'Here, this tool only writes drafts.',
  external_write: 'Here, this tool reaches outside your organization.',
  delegation: 'Here, this tool hands work to another assistant.',
});

export function toolSentence(
  tool: {
    availability: 'available' | 'unavailable' | 'unknown';
    class: string | null;
    requiresApproval: boolean | null;
  },
  t: Text = ENGLISH,
): string {
  if (tool.availability === 'unknown') {
    return t(
      'The list of tools cannot be read here yet, so anything that needs this tool is left out for now.',
    );
  }
  if (tool.availability === 'unavailable') {
    return t('This tool is not available here, so anything that needs it is left out.');
  }
  const kind = t((tool.class && CLASS_WORDS[tool.class]) || 'This tool is available here.');
  return tool.requiresApproval ? `${kind} ${t('A person approves each use.')}` : kind;
}

export const LEFT_OUT_WORDS: Record<string, string> = phrases({
  declined: 'You declined something it needs.',
  undecided: 'Something it needs is not decided yet.',
  tool_unavailable: 'A tool it needs is not available here',
  catalog_unavailable: 'The list of tools cannot be read here yet.',
  tool_needs_approval_mode: 'It would need to ask a person first, and it is not set up to.',
  tool_without_approval: 'A tool it needs does not ask a person first here',
  capability_understated: 'A tool it needs does more here than the pack said',
  name_in_use:
    'Your organization already has a record type with this name, and a pack never takes one over.',
});

export const ITEM_KIND_WORDS: Record<string, string> = phrases({
  object_type: 'Record type',
  agent_draft: 'Assistant draft',
  process_draft: 'Workflow draft',
  process_spec: 'Published workflow',
});

/** Where a person goes to carry on with something a pack made. Each of these checks access itself. */
export function itemHref(base: string, item: { kind: string; id: string }): string | null {
  switch (item.kind) {
    case 'object_type':
      return `${base}/objects/types/${item.id}`;
    case 'agent_draft':
      return `${base}/studio/agents/${item.id}`;
    case 'process_draft':
      return `${base}/studio/workflows/${item.id}`;
    default:
      return null;
  }
}
