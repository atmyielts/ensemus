// ADR-074. The form and the words of the company limits. What an owner may set is the service's decision,
// tried as the real roles in tests/integration/assistant-limits.test.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  expectedVersionFrom,
  handOnWords,
  limitLines,
  limitsFromForm,
  MOST_LEVELS,
} from '../../apps/web/src/lib/assistant-limits';
import { visibleSettings } from '../../apps/web/src/components/navigation-model';
import { repoRoot } from '../helpers/stack';

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

describe('the company limits form', () => {
  it('reads an empty field as no company limit, and never as nothing allowed', () => {
    expect(
      limitsFromForm(form({ maxDelegationDepth: '0', maxModelTurns: '', maxCostUsd: ' ' })),
    ).toEqual({
      maxDelegationDepth: 0,
      maxModelTurns: null,
      maxToolCalls: null,
      maxTotalTokens: null,
      maxCostUsd: null,
      timeoutSeconds: null,
    });
    expect(limitsFromForm(form({ maxDelegationDepth: '1', maxToolCalls: '0' }))?.maxToolCalls).toBe(
      0,
    );
  });

  it('refuses anything that is not a plain whole number, and a form with no level', () => {
    for (const typed of ['-1', '1.5', '1e3', '0x10', 'ten', '01'])
      expect(
        limitsFromForm(form({ maxDelegationDepth: '0', maxModelTurns: typed })),
        typed,
      ).toBeNull();
    expect(limitsFromForm(form({ maxModelTurns: '5' }))).toBeNull();
    expect(expectedVersionFrom(form({}))).toBeNull();
    expect(expectedVersionFrom(form({ version: '3' }))).toBe(3);
  });

  it('says every limit, set or not, in words', () => {
    expect([0, 1, 2].map((levels) => handOnWords(levels))).toEqual([
      'Not allowed',
      '1 level',
      '2 levels',
    ]);
    expect(MOST_LEVELS).toBe(5);
    const lines = limitLines({
      maxDelegationDepth: 0,
      maxModelTurns: 12,
      maxToolCalls: null,
      maxTotalTokens: 40_000,
      maxCostUsd: '1.5',
      timeoutSeconds: null,
    });
    expect(lines.map((line) => line.value)).toEqual([
      'Not allowed',
      'At most 12 model replies',
      'No company limit',
      'At most 40,000 tokens',
      'No company limit',
      'At most USD 1.5',
    ]);
  });

  it('is offered to an owner alone', () => {
    const shown = (role: string) =>
      visibleSettings(role).some((item) => item.path === 'settings/agents/limits');
    expect(['owner', 'admin', 'member', 'guest'].map(shown)).toEqual([true, false, false, false]);
  });
});

describe('migration 0932', () => {
  const sql = readFileSync(
    join(repoRoot, 'packages/database/migrations/0932_assistant_limits_owner.sql'),
    'utf8',
  );

  it('is flagged, and lets nobody but an owner at the web login write a version', () => {
    expect(sql.split(/\r?\n/)[0]).toBe('-- FLAGGED FOR HUMAN SECURITY REVIEW');
    expect(sql).toContain("app.interactive_privilege_allowed('security_policy.change')");
    expect(sql).toContain('app.tier_session_user() IS DISTINCT FROM session_user');
    expect(sql).toContain("current_setting('app.api_key_id',true)");
    expect(sql).toContain('BEFORE INSERT OR UPDATE ON governance.policy_bundles');
    expect(sql).not.toMatch(/\bGRANT\b/);
  });
});
