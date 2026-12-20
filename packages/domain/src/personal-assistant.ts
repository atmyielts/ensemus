// An assistant for every employee (ADR-079). Pure: what one is called, what a request may hold, and when a
// person may approve what their own assistant wrote. Nothing here reads a database.

export const ASSISTANT_NAME_MAX = 40;
export const ASSISTANT_NOTES_MAX = 1000;
/** Who may read a request: everyone in the company, or the person with the company's owners and admins. */
export const REQUEST_AUDIENCES = ['company', 'private'] as const;
export type RequestAudience = (typeof REQUEST_AUDIENCES)[number];
export const audienceClass = (audience: RequestAudience) =>
  audience === 'private' ? ('confidential' as const) : ('internal' as const);

/** The piece of work a request becomes is named by its first line, cut at a word. */
export function titleOfRequest(text: string): string {
  const line =
    text
      .split('\n')
      .map((part) => part.replace(/\s+/g, ' ').trim())
      .find(Boolean) ?? '';
  if (line.length <= 80) return line;
  const cut = line.slice(0, 79);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > 40 ? space : 79).trimEnd()}…`;
}

/** The tools whose everyday use a company may let people approve themselves. Email, and nothing else. */
export const SELF_APPROVABLE_TOOLS: ReadonlySet<string> = new Set(['email.send']);

/**
 * Whether a person may approve what their own assistant wrote (ADR-079 D4). Every part has to hold: an owner
 * turned it on, the run was the company's personal assistant's and the person's own, the step is an email, and
 * neither the work nor anything the run read is confidential or restricted. Everything else, money and
 * contracts and changes to other systems included, still goes to a second person.
 */
export function mayApproveOwn(facts: {
  selfApproveEmail: boolean;
  personalDefinitionId: string | null;
  runDefinitionId: string | null;
  /** The run was started by a person asking, and by no other assistant. */
  topLevel: boolean;
  initiatorMembershipId: string | null;
  approverMembershipId: string;
  toolName: string;
  /** The stronger of the work's class and the run's. */
  dataClass: string;
}): boolean {
  return (
    facts.selfApproveEmail &&
    facts.personalDefinitionId !== null &&
    facts.personalDefinitionId === facts.runDefinitionId &&
    facts.topLevel &&
    facts.initiatorMembershipId !== null &&
    facts.initiatorMembershipId === facts.approverMembershipId &&
    SELF_APPROVABLE_TOOLS.has(facts.toolName) &&
    (facts.dataClass === 'public' || facts.dataClass === 'internal')
  );
}
