// ADR-080: the choices the simpler pages make, without a page. Which steps one press takes, when it is offered,
// where a feature is found by the word somebody has for it, and which work a pasted address names.
import { allowedTransitions, stepsTo, WORK_STATES } from '@ensemus/domain/work-unit';
import { describe, expect, it } from 'vitest';
import { automationAreas } from '../../apps/web/src/lib/automation-areas';
import { findPlaces } from '../../apps/web/src/lib/find-places';
import { pickedWork } from '../../apps/web/src/lib/picked-work';
import { ENGLISH } from '../../apps/web/src/lib/text';
import { straightMoves } from '../../apps/web/src/lib/work-view';
import { textIn } from '../../apps/web/src/lib/words';
import {
  SETTINGS_DESTINATIONS,
  SETTINGS_GROUPS,
} from '../../apps/web/src/components/settings-destinations';

describe('the steps one press takes', () => {
  it('are each allowed from the one before', () => {
    for (const from of WORK_STATES)
      for (const to of ['running', 'completed'] as const) {
        let at = from;
        for (const step of stepsTo(from, to) ?? []) {
          expect(allowedTransitions(at), `${at} to ${step}`).toContain(step);
          at = step;
        }
        if (stepsTo(from, to)) expect(at).toBe(to);
      }
  });

  it('never pass a decision, bring back what ended, or go backwards', () => {
    for (const from of ['awaiting_approval', 'completed', 'failed', 'cancelled'] as const)
      expect([stepsTo(from, 'running'), stepsTo(from, 'completed')]).toEqual([null, null]);
    expect(stepsTo('verifying', 'running')).toBeNull();
  });
});

describe('when finishing in one press is offered', () => {
  const none = { artifactCount: 0, approvedReviewCount: 0, verifiedReceiptCount: 0 };
  const free = {
    criteria: [],
    evidence: none,
    isOwner: true,
    isHeldUp: false,
    hasPlan: false,
    isUnderReview: false,
  };
  it('is offered to the owner of work that needs nothing else', () => {
    expect(straightMoves('queued', free)).toEqual({ start: true, done: true });
    expect(straightMoves('running', free)).toEqual({ start: false, done: true });
  });
  it.each([
    ['somebody else answers for it', { isOwner: false }],
    ['a file is still asked for', { criteria: [{ kind: 'artifact_exists' as const }] }],
    ['it waits for other work', { isHeldUp: true }],
    ['a plan does it', { hasPlan: true }],
    ['a review is open', { isUnderReview: true }],
  ])('is not offered when %s', (_, facts) => {
    expect(straightMoves('running', { ...free, ...facts }).done).toBe(false);
  });
  it('is not offered on work that waits for a decision or has ended', () => {
    for (const status of ['awaiting_approval', 'completed', 'failed', 'cancelled'] as const)
      expect(straightMoves(status, free)).toEqual({ start: false, done: false });
  });
});

const base = '/o/00000000-0000-4000-8000-000000000001';
const find = (query: string, role = 'owner', t = ENGLISH) =>
  findPlaces(t, { base, role, hidden: new Set() }, query).map(({ href }) =>
    href.slice(base.length + 1),
  );

describe('finding a feature by its name or what it is for', () => {
  it('finds every automation and administration page by its own name, in all three languages', () => {
    for (const t of [ENGLISH, textIn('uz'), textIn('ru')]) {
      for (const area of automationAreas('owner'))
        expect(find(t(area.title), 'owner', t), area.title).toContain(`automation/${area.path}`);
      for (const item of SETTINGS_DESTINATIONS)
        expect(find(t(item.label), 'owner', t), item.label).toContain(item.path);
    }
  });
  it('shows a member nothing only owners and admins open', () => {
    const all = SETTINGS_DESTINATIONS.flatMap((item) => find(item.label, 'member'));
    expect(all.filter((path) => path.startsWith('settings/budgets'))).toEqual([]);
    for (const area of automationAreas('owner').filter(({ admin }) => admin))
      expect(find(area.title, 'member')).not.toContain(`automation/${area.path}`);
  });
  it('says nothing to an empty search', () => {
    expect([find(''), find('  '), find('zzqx')]).toEqual([[], [], []]);
  });
});

describe('the groups', () => {
  it('leave no administration page out', () => {
    const groups = SETTINGS_GROUPS.map(({ key }) => key);
    for (const item of SETTINGS_DESTINATIONS) expect(groups).toContain(item.group);
    expect(automationAreas('owner')).toHaveLength(13);
    expect(SETTINGS_DESTINATIONS).toHaveLength(17);
  });
  it('are found by what somebody wants to do, too', () => {
    expect(find('invite')).toContain('people');
    expect(find('taklif', 'owner', textIn('uz'))).toContain('people');
    expect(find('invite', 'member')).toEqual([]);
  });
});

it('reads the work out of a pasted address, and otherwise the choice in the list', () => {
  const id = '0ac3b1de-1111-4000-8000-0000000000ff';
  const form = new FormData();
  form.set('workUnitId', id);
  expect(pickedWork(form)).toBe(id);
  const other = '0AC3B1DE-2222-4000-8000-0000000000FF';
  form.set('workAddress', `https://ensemus.example/o/${id}/work/${other}/run`);
  expect(pickedWork(form)).toBe(other.toLowerCase());
  form.set('workAddress', 'not an address');
  expect(pickedWork(form)).toBe(id);
});
