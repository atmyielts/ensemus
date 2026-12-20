// Owned by the agents slice (AGENT-01). Pure rules checked at publish, so a bad grant never becomes an
// immutable version (ADR-028 FD-19, G10). It is here rather than in agent-runtime because the web tier
// runs this, and it may not import agent-runtime.
import { usdToMicros } from '@ensemus/domain/ai';
import { parseConnectedToolId } from '@ensemus/domain/connected-tools';
import { FORBIDDEN_TOOL_PREFIXES, isActionTool, toolManifest } from '@ensemus/domain/ai-tools';

export type OrgAgentLimits = {
  maxDelegationDepth: number;
  maxModelTurns: number;
  maxToolCalls: number;
  maxTotalTokens: number;
  maxCostMicros: number;
  timeoutSeconds: number;
};

export type SpecLintCode =
  | 'UNKNOWN_TOOL'
  | 'FORBIDDEN_TOOL'
  | 'TOOL_BOTH_ALLOWED_AND_DENIED'
  | 'LIMIT_ABOVE_POLICY'
  | 'SKILLS_INVALID'
  | 'SANDBOX_GRANT_TOO_WIDE'
  | 'NOT_LINTED';

export type SpecLintResult = { ok: true } | { ok: false; codes: readonly SpecLintCode[] };

/** The largest whole amount `agent_runs.timeout_seconds` holds. A longer one could never start a run. */
const MAX_TIMEOUT_SECONDS = 2_147_483_647;
/** What the spec's own format can write, and what its schema allows for the two it bounds. */
const MAX_SPEC_MODEL_TURNS = 100;
const MAX_SPEC_TOOL_CALLS = 500;
const MAX_SPEC_DELEGATION_DEPTH = 5;
const MAX_SPEC_COST_USD = '999999999.999999';

/**
 * With no active policy document, only the spec's own ranges apply, and nothing may delegate. These are
 * the limits of the format and not choices about how much an agent should spend: a person's budget is
 * what holds spending, and there is no budget by default (ADR-028 open questions 8 and 10).
 */
export const NO_POLICY_AGENT_LIMITS: OrgAgentLimits = {
  maxDelegationDepth: 0,
  maxModelTurns: MAX_SPEC_MODEL_TURNS,
  maxToolCalls: MAX_SPEC_TOOL_CALLS,
  maxTotalTokens: Number.MAX_SAFE_INTEGER,
  maxCostMicros: usdToMicros(MAX_SPEC_COST_USD),
  timeoutSeconds: MAX_TIMEOUT_SECONDS,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

const isStringList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

function microsOf(usd: unknown): number | null {
  if (typeof usd !== 'string') return null;
  try {
    return usdToMicros(usd);
  } catch {
    return null;
  }
}

function lintTools(tools: unknown, codes: Set<SpecLintCode>) {
  if (!isRecord(tools) || !isStringList(tools.allow)) {
    codes.add('NOT_LINTED');
    return;
  }
  // A denied name asks for nothing, so anything may be denied. Only what is allowed has to exist.
  for (const tool of tools.allow) {
    const name = tool.toLowerCase();
    if (FORBIDDEN_TOOL_PREFIXES.some((prefix) => name.startsWith(prefix))) {
      codes.add('FORBIDDEN_TOOL');
    } else if (!toolManifest(tool)) {
      codes.add('UNKNOWN_TOOL');
    }
  }
  if (tools.deny === undefined) return;
  if (!isStringList(tools.deny)) {
    codes.add('NOT_LINTED');
    return;
  }
  const denied = new Set(tools.deny);
  if (tools.allow.some((tool) => denied.has(tool))) codes.add('TOOL_BOTH_ALLOWED_AND_DENIED');
}

const SKILL_VERSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** The most skills a version may name (ADR-042). Whether each is usable is checked against the database. */
export const MAX_SPEC_SKILLS = 5;

function lintSkills(skills: unknown, codes: Set<SpecLintCode>) {
  if (skills === undefined) return;
  if (!isStringList(skills)) {
    codes.add('NOT_LINTED');
    return;
  }
  if (
    skills.length > MAX_SPEC_SKILLS ||
    skills.some((id) => !SKILL_VERSION_ID.test(id)) ||
    new Set(skills.map((id) => id.toLowerCase())).size !== skills.length
  )
    codes.add('SKILLS_INVALID');
}

/**
 * A sandbox agent may publish on a scripted evaluation, which proves nothing about a model. So it may only
 * read, or draft inside Ensemus: no tool that changes anything through a connection, nothing that needs a
 * person to approve an effect outside, and no delegation, through which it could reach a wider agent.
 * The gateway enforces a version's grants on every call, so narrowing them here narrows every run.
 */
function lintSandbox(spec: Record<string, unknown>, codes: Set<SpecLintCode>) {
  if (spec.sandbox === undefined) return;
  const tools = spec.tools;
  const execution = spec.execution;
  if (spec.sandbox !== true || !isRecord(tools) || !isStringList(tools.allow)) {
    codes.add('NOT_LINTED');
    return;
  }
  if (!isRecord(execution)) return; // lintLimits has already refused it.
  const tooWide = tools.allow.some((tool) => {
    const manifest = toolManifest(tool);
    // An unknown tool is refused by lintTools already. Here it only must not count as narrow.
    if (!manifest) return true;
    const inside = manifest.class === 'read_only' || manifest.class === 'draft_only';
    // Another company's server is outside, even to read from: what is asked of it leaves.
    const elsewhere = parseConnectedToolId(tool) !== null;
    return !inside || manifest.requiresApproval || isActionTool(manifest) || elsewhere;
  });
  if (tooWide || execution.max_delegation_depth !== 0) codes.add('SANDBOX_GRANT_TOO_WIDE');
}

/**
 * Written as "not at or under", so a limit that is not a number refuses rather than letting everything
 * through, which is what `value > NaN` would do.
 */
const within = (value: number, limit: number) => value <= limit;

function lintLimits(execution: unknown, limits: OrgAgentLimits, codes: Set<SpecLintCode>) {
  if (!isRecord(execution)) {
    codes.add('NOT_LINTED');
    return;
  }
  const cost = microsOf(execution.max_cost_usd);
  const pairs: readonly [unknown, number][] = [
    [execution.max_model_turns, limits.maxModelTurns],
    [execution.max_tool_calls, limits.maxToolCalls],
    [execution.max_total_tokens, limits.maxTotalTokens],
    [execution.timeout_seconds, limits.timeoutSeconds],
    [execution.max_delegation_depth, limits.maxDelegationDepth],
    [cost, limits.maxCostMicros],
  ];
  for (const [value, limit] of pairs) {
    if (!isCount(value)) codes.add('NOT_LINTED');
    else if (!within(value, limit)) codes.add('LIMIT_ABOVE_POLICY');
  }
}

/**
 * Checks what a manifest asks for. It takes `unknown` because a caller may lint something the schema has
 * not passed, so anything it cannot read is refused with `NOT_LINTED` and never taken to mean "none".
 */
export function lintAgentSpec(spec: unknown, limits: OrgAgentLimits): SpecLintResult {
  if (!isRecord(spec)) return { ok: false, codes: ['NOT_LINTED'] };
  const codes = new Set<SpecLintCode>();
  lintTools(spec.tools, codes);
  lintSkills(spec.skills, codes);
  lintLimits(spec.execution, limits, codes);
  lintSandbox(spec, codes);
  if (codes.size === 0) return { ok: true };
  return { ok: false, codes: [...codes] };
}

/**
 * The agent limits in a `governance.policy_bundles` document, where company-security-policy.yaml puts
 * them: `organization_policy.agent_limits`. A document can only tighten the spec's range. A limit it does
 * not name stays at that range, except delegation, which stays at none.
 *
 * Null means the document says something this cannot read. The caller refuses to publish against it, since
 * skipping a limit somebody wrote would let through what they meant to stop.
 */
export function agentLimitsFromPolicyDocument(document: unknown): OrgAgentLimits | null {
  if (!isRecord(document)) return null;
  const policy = document.organization_policy;
  if (policy === undefined) return NO_POLICY_AGENT_LIMITS;
  if (!isRecord(policy)) return null;
  const block = policy.agent_limits;
  if (block === undefined) return NO_POLICY_AGENT_LIMITS;
  if (!isRecord(block)) return null;

  const counts: readonly (readonly [unknown, number])[] = [
    [block.max_delegation_depth, MAX_SPEC_DELEGATION_DEPTH],
    [block.max_model_turns, MAX_SPEC_MODEL_TURNS],
    [block.max_tool_calls, MAX_SPEC_TOOL_CALLS],
    [block.max_total_tokens, NO_POLICY_AGENT_LIMITS.maxTotalTokens],
    [block.timeout_seconds, NO_POLICY_AGENT_LIMITS.timeoutSeconds],
  ];
  if (counts.some(([value]) => value !== undefined && !isCount(value))) return null;
  const tightened = (value: unknown, range: number, absent = range) =>
    isCount(value) ? Math.min(value, range) : absent;

  const cost = block.max_cost_usd === undefined ? undefined : microsOf(block.max_cost_usd);
  if (cost === null) return null;

  return {
    maxDelegationDepth: tightened(
      block.max_delegation_depth,
      MAX_SPEC_DELEGATION_DEPTH,
      NO_POLICY_AGENT_LIMITS.maxDelegationDepth,
    ),
    maxModelTurns: tightened(block.max_model_turns, MAX_SPEC_MODEL_TURNS),
    maxToolCalls: tightened(block.max_tool_calls, MAX_SPEC_TOOL_CALLS),
    maxTotalTokens: tightened(block.max_total_tokens, NO_POLICY_AGENT_LIMITS.maxTotalTokens),
    maxCostMicros: cost ?? NO_POLICY_AGENT_LIMITS.maxCostMicros,
    timeoutSeconds: tightened(block.timeout_seconds, NO_POLICY_AGENT_LIMITS.timeoutSeconds),
  };
}

/**
 * The limits a company sets itself (ADR-074), in the units of the document. Null is "not set", which leaves
 * the platform's own ceiling. Handing work on is never null: not set means none.
 */
export type CompanyAgentLimits = {
  maxDelegationDepth: number;
  maxModelTurns: number | null;
  maxToolCalls: number | null;
  maxTotalTokens: number | null;
  /** Decimal text, as a spec writes it. */
  maxCostUsd: string | null;
  timeoutSeconds: number | null;
};

/** The least and the most each may be set to. A company can only choose inside what the platform allows. */
export const COMPANY_LIMIT_RANGES = {
  maxDelegationDepth: [0, MAX_SPEC_DELEGATION_DEPTH],
  maxModelTurns: [1, MAX_SPEC_MODEL_TURNS],
  maxToolCalls: [0, MAX_SPEC_TOOL_CALLS],
  maxTotalTokens: [1, NO_POLICY_AGENT_LIMITS.maxTotalTokens],
  timeoutSeconds: [1, MAX_TIMEOUT_SECONDS],
} as const satisfies Record<
  Exclude<keyof CompanyAgentLimits, 'maxCostUsd'>,
  readonly [number, number]
>;

/**
 * Whether these can be set. Above the platform's ceiling is refused and never trimmed, so nobody reads a
 * number on the page that is not the one in force.
 */
export function companyLimitsAreValid(limits: CompanyAgentLimits): boolean {
  const inRange = (value: number | null, [least, most]: readonly [number, number]) =>
    value === null || (Number.isSafeInteger(value) && value >= least && value <= most);
  const cost = limits.maxCostUsd === null ? 1 : microsOf(limits.maxCostUsd);
  return (
    limits.maxDelegationDepth !== null &&
    inRange(limits.maxDelegationDepth, COMPANY_LIMIT_RANGES.maxDelegationDepth) &&
    inRange(limits.maxModelTurns, COMPANY_LIMIT_RANGES.maxModelTurns) &&
    inRange(limits.maxToolCalls, COMPANY_LIMIT_RANGES.maxToolCalls) &&
    inRange(limits.maxTotalTokens, COMPANY_LIMIT_RANGES.maxTotalTokens) &&
    inRange(limits.timeoutSeconds, COMPANY_LIMIT_RANGES.timeoutSeconds) &&
    cost !== null &&
    cost > 0 &&
    cost <= NO_POLICY_AGENT_LIMITS.maxCostMicros
  );
}

const agentLimitsBlock = (document: unknown) => {
  const policy = isRecord(document) ? document.organization_policy : undefined;
  const block = isRecord(policy) ? policy.agent_limits : undefined;
  return isRecord(block) ? block : {};
};

/** What a document itself sets, for showing. Null when publishing would refuse to read it. */
export function companyLimitsIn(document: unknown): CompanyAgentLimits | null {
  const effective = agentLimitsFromPolicyDocument(document);
  if (!effective) return null;
  const block = agentLimitsBlock(document);
  const set = (name: string, value: number) => (block[name] === undefined ? null : value);
  return {
    maxDelegationDepth: effective.maxDelegationDepth,
    maxModelTurns: set('max_model_turns', effective.maxModelTurns),
    maxToolCalls: set('max_tool_calls', effective.maxToolCalls),
    maxTotalTokens: set('max_total_tokens', effective.maxTotalTokens),
    maxCostUsd: typeof block.max_cost_usd === 'string' ? block.max_cost_usd : null,
    timeoutSeconds: set('timeout_seconds', effective.timeoutSeconds),
  };
}

/**
 * The next document: the one in force with its agent limits replaced, and everything else in it kept as it
 * is. A document may also hold what may be sent to a model (`denyClasses`, `allowedRegions`), and setting
 * agent limits must never drop that.
 *
 * Handing on takes a number at once as well as a depth. A run waits for each assistant it asks before it
 * asks another, so one is all a run can use, and one is what is written.
 */
export function withCompanyLimits(
  document: unknown,
  limits: CompanyAgentLimits,
): Record<string, unknown> {
  const kept = isRecord(document) ? document : {};
  const policy = isRecord(kept.organization_policy) ? kept.organization_policy : {};
  const fields: Record<string, unknown> = {
    max_delegation_depth: limits.maxDelegationDepth,
    max_delegation_fan_out: limits.maxDelegationDepth > 0 ? 1 : 0,
    max_model_turns: limits.maxModelTurns,
    max_tool_calls: limits.maxToolCalls,
    max_total_tokens: limits.maxTotalTokens,
    max_cost_usd: limits.maxCostUsd,
    timeout_seconds: limits.timeoutSeconds,
  };
  const others = Object.entries(agentLimitsBlock(document)).filter(([name]) => !(name in fields));
  const named = Object.entries(fields).filter(([, value]) => value !== null);
  return {
    ...kept,
    organization_policy: { ...policy, agent_limits: Object.fromEntries([...others, ...named]) },
  };
}
