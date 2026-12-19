// Repeating work over the API (ADR-072): what the routes send, against the spec, and what they take.
// tests/stack/work-schedules-api.test.ts puts the real routes through the same validator.
import { describe, expect, it, vi } from 'vitest';
import { contractProblems } from '../helpers/openapi';

// Importing the real package from outside a server component throws, which is what it is for.
vi.mock('../../apps/web/node_modules/server-only/index.js', () => ({}));

const api = await import('../../apps/web/src/server/work-schedule-api');

const ORG = '6f1c2c6e-1111-4111-8111-111111111111';
const ID = '6f1c2c6e-2222-4222-8222-222222222222';
const PERSON = '6f1c2c6e-3333-4333-8333-333333333333';
const at = new Date('2026-12-21T04:00:00.000Z');
const shared = { every: 1, startsOn: '2026-12-14', at: '09:00', timeZone: 'Asia/Tashkent' };
const rules = [
  { ...shared, frequency: 'daily' as const },
  { ...shared, frequency: 'weekly' as const, weekdays: [1, 5] },
  { ...shared, frequency: 'monthly' as const, monthDay: 31 },
];
type View = Parameters<typeof api.workScheduleDto>[0];
const view = (extra: Partial<View>): View => ({
  organizationId: ORG,
  id: ID,
  createdByMembershipId: PERSON,
  personName: 'Generated person',
  isMine: true,
  title: 'Generated title',
  objective: null,
  projectId: null,
  classification: 'internal',
  completionCriteria: [{ kind: 'artifact_exists' }],
  dueInDays: null,
  agentVersionId: null,
  rule: rules[0]!,
  nextDueAt: at,
  status: 'active',
  stopCode: null,
  version: 1,
  createdAt: at,
  updatedAt: at,
  ...extra,
});
const problems = (path: string, status: number, body: unknown, method = 'GET') =>
  contractProblems({
    method,
    path: `/api/v1/organizations/${ORG}/work-schedules${path}`,
    status,
    headers: new Headers({ 'content-type': 'application/json', etag: '"1"' }),
    text: JSON.stringify(body),
  }).problems;

describe('what the API sends for repeating work', () => {
  it.each(rules)('is what the spec says, repeating $frequency', (rule) => {
    const dto = api.workScheduleDto(view({ rule }));
    expect(problems('', 200, { items: [dto], is_cut: false })).toEqual([]);
    expect(problems('', 201, dto, 'POST')).toEqual([]);
    expect(problems(`/${ID}/pause`, 200, dto, 'POST')).toEqual([]);
  });

  it('lists what its dates came to, on reading one', () => {
    const made = { dueAt: at, outcome: 'created', workUnitId: ID, stopCode: null, missed: 2 };
    const skipped = { ...made, outcome: 'skipped', workUnitId: null, stopCode: 'PERSON_LEFT' };
    const occurrences = [made, skipped].map((one) =>
      api.occurrenceDto({ ...one, agentRunId: null, runStopCode: null }),
    );
    expect(problems(`/${ID}`, 200, { ...api.workScheduleDto(view({})), occurrences })).toEqual([]);
  });

  it('promises no next date for one that is paused or ended', () => {
    for (const status of ['paused', 'ended'])
      expect(api.workScheduleDto(view({ status })).next_due_at).toBeNull();
    expect(api.workScheduleDto(view({})).next_due_at).toBe(at.toISOString());
  });
});

describe('what the API takes', () => {
  const rule = {
    frequency: 'weekly',
    every: 2,
    weekdays: [1],
    starts_on: '2026-12-14',
    at: '09:00',
    time_zone: 'Asia/Tashkent',
  };

  it('puts every field into the service’s own names', () => {
    const body = api.createScheduleBody.parse({
      title: 'Generated title',
      rule,
      project_id: ID,
      due_in_days: 0,
      completion_criteria: { reviewer_approved: true, artifact_exists: false },
    });
    expect(api.newScheduleFrom(body)).toEqual({
      title: 'Generated title',
      rule: { ...shared, frequency: 'weekly', every: 2, weekdays: [1] },
      completionCriteria: [{ kind: 'reviewer_approved' }],
      projectId: ID,
      dueInDays: 0,
    });
  });

  it.each([
    ['a person to make it as', { person_membership_id: PERSON }],
    ['a status', { status: 'paused' }],
    ['evidence from outside', { completion_criteria: { external_receipt: true } }],
    ['a weekly rule with no day', { rule: { ...rule, weekdays: [] } }],
    ['a rule of another kind', { rule: { ...rule, frequency: 'hourly' } }],
  ])('refuses %s', (_, extra) => {
    const body = { title: 'Generated title', rule, ...extra };
    expect(api.createScheduleBody.safeParse(body).success).toBe(false);
  });
});
