// Saved filters and the bulk page carry the work list's own query (ADR-045).
import { savedViewQuery } from '@ensemus/application/saved-views';
import { describe, expect, it } from 'vitest';
import {
  bulkWorkHref,
  readBulkOutcome,
  savedQueryOf,
  savedViewHref,
} from '../../apps/web/src/lib/saved-view-query';
import { readWorkListAddress } from '../../apps/web/src/lib/work-list-address';

const PERSON = '0b6c2f0e-4a51-4c3e-9d1e-6a3f2b7c8d90';

describe('saved work filters', () => {
  it('keeps the filters and order, and drops a place in the list and a calendar month', () => {
    const address = readWorkListAddress({
      status: 'running',
      owner: 'me',
      sort: 'due',
      cursor: 'abc',
      view: 'calendar',
      month: '2026-12',
      q: 'monthly report',
    });
    const query = savedQueryOf(address);
    expect(new URLSearchParams(query).get('cursor')).toBeNull();
    expect(new URLSearchParams(query).get('month')).toBeNull();
    expect(new URLSearchParams(query).get('view')).toBe('calendar');
    expect(new URLSearchParams(query).get('status')).toBe('running');
    expect(new URLSearchParams(query).get('q')).toBe('monthly report');
    expect(savedViewQuery.safeParse(query).success).toBe(true);
    // What is saved opens the same list again.
    expect(readWorkListAddress(Object.fromEntries(new URLSearchParams(query)))).toMatchObject({
      status: 'running',
      owner: 'me',
      sort: 'due',
      q: 'monthly report',
    });
  });

  it('saves nothing the list would not read, and nothing that is a whole address', () => {
    const query = savedQueryOf(
      readWorkListAddress({ owner: 'javascript:alert(1)', status: 'nonsense', client: PERSON }),
    );
    expect(query).toBe(`client=${PERSON}`);
    expect(savedViewQuery.safeParse('https://elsewhere.example/x').success).toBe(false);
    expect(savedViewQuery.safeParse('q=a b').success).toBe(false);
    expect(savedViewQuery.safeParse('status=done&cursor=abc').success).toBe(false);
    expect(savedViewQuery.safeParse('q=' + 'a'.repeat(600)).success).toBe(false);
  });

  it('opens on the work list, and the bulk page keeps the same filter as a list', () => {
    expect(savedViewHref('/o/x', '')).toBe('/o/x/work?view=list');
    expect(savedViewHref('/o/x', 'due=week')).toBe('/o/x/work?due=week');
    const address = readWorkListAddress({ view: 'board', due: 'overdue', month: '2026-12' });
    expect(bulkWorkHref('/o/x', address)).toBe('/o/x/work/bulk?due=overdue');
    expect(bulkWorkHref('/o/x', address, { cursor: 'n1' })).toBe(
      '/o/x/work/bulk?due=overdue&cursor=n1',
    );
  });

  it('reads back only a counted outcome', () => {
    expect(readBulkOutcome({ changed: '3', refused: '1', code: 'VERSION_CONFLICT' })).toEqual({
      changed: 3,
      refused: 1,
      firstCode: 'VERSION_CONFLICT',
    });
    expect(readBulkOutcome({ changed: '3' })).toBeUndefined();
    expect(readBulkOutcome({ changed: '3', refused: '0', code: '<b>' })).toEqual({
      changed: 3,
      refused: 0,
    });
    expect(readBulkOutcome({ changed: '999', refused: '0' })).toBeUndefined();
  });
});
