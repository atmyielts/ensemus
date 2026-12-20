import { describe, expect, it } from 'vitest';
import { ASSISTANT_TEMPLATES, TEMPLATE_TOOLS, templateRole } from './assistant-templates';
import { parseRuleDefinition } from './automation-rules';

describe('ready-made department assistants', () => {
  it('ships the five departments and one for everyone, each once', () => {
    expect(ASSISTANT_TEMPLATES.map((t) => t.key)).toEqual([
      'accountant',
      'hr_onboarding',
      'sales_follow_up',
      'support_triage',
      'procurement',
      'personal_assistant',
    ]);
  });

  it.each(ASSISTANT_TEMPLATES)(
    '$key only reads and drafts, has no budget, and needs review',
    (t) => {
      expect(t.answers.toolIds.every((id) => TEMPLATE_TOOLS.has(id))).toBe(true);
      expect(t.answers.maxCostMicros).toBeNull();
      expect(t.answers.autonomy).toBe('draft_for_review');
      expect(t.answers.memoryWrite).toBe('none');
      expect(t.answers.dataClasses).not.toContain('confidential');
      expect(t.skills.length).toBeGreaterThan(0);
    },
  );

  it.each(ASSISTANT_TEMPLATES)('$key has a starter workflow of valid rules', (t) => {
    expect(t.starterRules.length).toBeGreaterThan(0);
    for (const rule of t.starterRules) expect(parseRuleDefinition(rule.definition)).not.toBeNull();
  });

  it.each(ASSISTANT_TEMPLATES)('$key fits what a draft may hold', (t) => {
    const role = templateRole(t);
    expect(role.length).toBeLessThanOrEqual(2000);
    expect(role).toContain(`Skill: ${t.skills[0]!.name}`);
    expect(t.answers.intendedOutcome.length).toBeLessThanOrEqual(2000);
    expect(t.answers.boundaries.every((b) => b.length <= 500)).toBe(true);
    expect(t.name.length).toBeLessThanOrEqual(120);
  });
});
