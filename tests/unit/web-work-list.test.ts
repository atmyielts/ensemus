// The work list's address is typed by people and pasted between them, so it is read as untrusted text.
import { describe, expect, it } from 'vitest';
import {
  calendarMonth,
  isFiltered,
  readWorkListAddress,
  workListHref,
} from '../../apps/web/src/lib/work-list-address';
import { moveLabel, offeredMoves } from '../../apps/web/src/lib/work-view';

const ID = '0b6f1d1e-2c3a-4b5c-8d9e-0f1a2b3c4d5e';

describe('the address of a work list', () => {
  it('reads every choice back from the address it makes', () => {
    const address = readWorkListAddress({
      view: 'board',
      sort: 'due',
      status: 'blocked',
      owner: 'me',
      client: ID.toUpperCase(),
      project: ID,
      due: 'overdue',
      q: '  board pack ',
    });
    expect(address).toEqual({
      view: 'board',
      sort: 'due',
      status: 'blocked',
      owner: 'me',
      client: ID,
      project: ID,
      due: 'overdue',
      q: 'board pack',
    });
    const href = workListHref('/o/org', address);
    const query = Object.fromEntries(new URLSearchParams(href.split('?')[1]));
    expect(readWorkListAddress(query)).toEqual(address);
  });

  it('ignores anything that is not one of the choices', () => {
    const address = readWorkListAddress({
      view: 'admin',
      sort: 'title; drop table',
      status: '__proto__',
      owner: 'someone-else',
      client: '../../secrets',
      project: [ID, ID],
      due: 'never',
      month: '2026-13',
      q: '   ',
    });
    // It asked something of the list, so it is the list, with nothing that means nothing.
    expect(address).toEqual({ view: 'list', sort: 'newest' });
    expect(isFiltered(address)).toBe(false);
    expect(workListHref('/o/org', address)).toBe('/o/org/work?view=list');
  });

  it('opens on somebody’s own tasks, and on the list as soon as it is asked anything', () => {
    const viewOf = (raw: Record<string, string>) => readWorkListAddress(raw).view;
    expect(viewOf({})).toBe('mine');
    expect(viewOf({ error: 'NOT_FOUND', saved: '1' })).toBe('mine');
    for (const asked of ['status', 'owner', 'client', 'project', 'due', 'q', 'sort', 'cursor'])
      expect(viewOf({ [asked]: 'anything' }), asked).toBe('list');
    for (const view of ['mine', 'given', 'list', 'board', 'calendar'])
      expect(viewOf({ view })).toBe(view);
    // Every view is found again at its own address.
    for (const view of ['mine', 'given', 'list', 'board', 'calendar'] as const) {
      const href = workListHref('/o/org', { view, sort: 'newest' });
      expect(viewOf(Object.fromEntries(new URL(href, 'https://e.example').searchParams))).toBe(
        view,
      );
    }
  });

  it('reads a layout as another name for the view, and the view first', () => {
    const viewOf = (raw: Record<string, string>) => readWorkListAddress(raw).view;
    expect(viewOf({ layout: 'table' })).toBe('list');
    expect(viewOf({ layout: 'board' })).toBe('board');
    expect(viewOf({ layout: 'calendar', month: '2026-12' })).toBe('calendar');
    expect(viewOf({ layout: 'calendar', view: 'board' })).toBe('board');
    for (const layout of ['gallery', 'constructor', '']) expect(viewOf({ layout })).toBe('mine');
    expect(workListHref('/o/org', readWorkListAddress({ layout: 'board' }))).toBe(
      '/o/org/work?view=board',
    );
  });

  it('drops a place in the list and a month when they no longer mean anything', () => {
    const address = readWorkListAddress({ view: 'calendar', month: '2026-12', cursor: 'abc' });
    expect(workListHref('/o/org', address)).toBe('/o/org/work?view=calendar&month=2026-12');
    expect(workListHref('/o/org', address, { view: 'board' })).toBe('/o/org/work?view=board');
  });
});

describe('a calendar month', () => {
  it('holds whole weeks from Monday, and knows its neighbours across a year', () => {
    const month = calendarMonth('2026-12', new Date('2020-01-01T00:00:00Z'));
    expect(month.weeks[0]?.[0]?.key).toBe('2026-11-30');
    expect(month.weeks.at(-1)?.at(-1)?.key).toBe('2027-01-03');
    expect(month.weeks.every((week) => week.length === 7)).toBe(true);
    expect(month.weeks.flat().filter((day) => day.inMonth)).toHaveLength(31);
    expect([month.previous, month.next]).toEqual(['2026-11', '2027-01']);
    expect(month.to.toISOString()).toBe('2027-01-04T00:00:00.000Z');
  });
  it('falls back to this month', () => {
    expect(calendarMonth(undefined, new Date('2026-02-10T23:59:00Z')).key).toBe('2026-02');
    expect(calendarMonth('nonsense', new Date('2026-02-10T23:59:00Z')).weeks).toHaveLength(5);
  });
});

describe('the moves a card or a page offers', () => {
  const none = { artifactCount: 0, approvedReviewCount: 0, verifiedReceiptCount: 0 };
  const facts = { criteria: [], evidence: none, isOwner: true, isHeldUp: false };

  it('never offers a decision that belongs to a reviewer, or stopping', () => {
    expect(offeredMoves('awaiting_approval', facts)).toEqual([]);
    expect(offeredMoves('running', facts)).toEqual(['blocked', 'verifying', 'failed']);
  });
  it('offers done only to the owner, or once the evidence is there', () => {
    expect(offeredMoves('verifying', facts)).toContain('completed');
    expect(offeredMoves('verifying', { ...facts, isOwner: false })).not.toContain('completed');
    const asked = { ...facts, criteria: [{ kind: 'artifact_exists' as const }], isOwner: false };
    expect(offeredMoves('verifying', asked)).not.toContain('completed');
    expect(
      offeredMoves('verifying', { ...asked, evidence: { ...none, artifactCount: 1 } }),
    ).toContain('completed');
  });
  it('does not offer ready while other work holds it up', () => {
    expect(offeredMoves('queued', { ...facts, isHeldUp: true })).toEqual([]);
  });
  it('names a step back as one', () => {
    expect(moveLabel('verifying', 'running', false)).toBe('Back to in progress');
    expect(moveLabel('verifying', 'completed', true)).toBe('Confirm this is done');
  });
});
