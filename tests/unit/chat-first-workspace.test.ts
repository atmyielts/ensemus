// The pieces of the chat-first workspace that decide something (ADR-083): which day a conversation is under, what
// search can jump to, how tasks are split, and what a table's address may ask for.
import { conditionField, testsFor } from '@ensemus/domain/record-grid';
import type { ObjectField } from '@ensemus/domain/custom-object';
import { describe, expect, it } from 'vitest';
import { chatDays } from '../../apps/web/src/lib/chat-days';
import { jumpTo } from '../../apps/web/src/lib/jump';
import { gridQuery, readGridAddress } from '../../apps/web/src/lib/record-grid';
import { TABLE_TEMPLATES, templateShape } from '../../apps/web/src/lib/table-templates';
import { taskDays } from '../../apps/web/src/lib/task-days';
import { readWorkListAddress, workListHref } from '../../apps/web/src/lib/work-list-address';
import { textIn } from '../../apps/web/src/lib/words';
import { validateObjectSchema } from '@ensemus/domain/custom-object';

describe('conversations by day', () => {
  const now = '2026-12-21T20:30:00.000Z';
  const chat = (at: string) => ({ at });
  it('uses the reader’s own day, not the server’s', () => {
    const chats = [chat('2026-12-21T19:30:00.000Z'), chat('2026-12-21T18:30:00.000Z')];
    expect(chatDays(chats, now, 0).map(({ day }) => day)).toEqual(['Today']);
    // In Tashkent it is already the 22nd, and one of the two was written before midnight.
    expect(chatDays(chats, now, 300).map(({ day, chats: of }) => [day, of.length])).toEqual([
      ['Today', 1],
      ['Yesterday', 1],
    ]);
  });
  it('keeps the order it was given, puts a clock that runs ahead under today, and shows no empty day', () => {
    const chats = [chat('2026-12-22T01:00:00.000Z'), chat('2026-11-01T00:00:00.000Z')];
    expect(chatDays(chats, now, 0).map(({ day }) => day)).toEqual(['Today', 'Earlier']);
    expect(chatDays([], now, 0)).toEqual([]);
  });
});

describe('going straight to a page', () => {
  const groups = [
    {
      label: 'Har kuni',
      items: [
        { label: 'Vazifalar', href: '/o/1/work', icon: 'work' },
        {
          label: 'Sozlamalar',
          href: '/o/1/settings',
          icon: 'settings',
          children: [{ label: 'Yordamçini sozlaş', href: '/o/1/settings/assistant', icon: 'x' }],
        },
      ],
    },
  ] as unknown as Parameters<typeof jumpTo>[1];
  const chats = [{ id: 'c1', title: 'Vazifa haqida' }];
  const find = (typed: string) => jumpTo(typed, groups, chats, '/o/1').map(({ href }) => href);
  it('finds pages, the pages inside them, and conversations', () => {
    expect(find('vazifa')).toEqual(['/o/1/work', '/o/1/assistant/c1']);
    expect(find('yordamchi sozlash')).toEqual(['/o/1/settings/assistant']);
  });
  it('offers nothing for nothing, and nothing it was not given', () => {
    expect(find('  ')).toEqual([]);
    expect(find('billing')).toEqual([]);
  });
});

describe('tasks by when they are due', () => {
  it('puts what is late first and what has no date last', () => {
    const day = (value: string | null) => ({
      dueAt: value ? new Date(`${value}T00:00:00Z`) : null,
    });
    const groups = taskDays(
      [day(null), day('2026-12-22'), day('2026-12-21'), day('2026-12-20')],
      new Date('2026-12-21T23:00:00Z'),
    );
    expect(groups.map(({ day: name }) => name)).toEqual(['overdue', 'today', 'later', 'none']);
  });
  it('has an address of its own, which carries no filter it would not use', () => {
    const address = readWorkListAddress({ view: 'mine', status: 'blocked' });
    expect(address.view).toBe('mine');
    expect(workListHref('/o/1', address)).toBe('/o/1/work?view=mine');
    expect(workListHref('/o/1', { ...address, view: 'board' })).toContain('status=blocked');
  });
});

describe('what a table can be asked', () => {
  const field = (key: string, kind: ObjectField['kind'], options?: string[]): ObjectField => ({
    key,
    label: key,
    kind,
    required: false,
    indexed: false,
    ...(options ? { options } : {}),
  });
  const fields = [
    field('price', 'number'),
    field('due', 'date'),
    field('stage', 'enum', ['New', 'Done']),
    field('note', 'text'),
  ];
  it('reads back exactly what it writes', () => {
    const address = readGridAddress(
      {
        column: ['price', 'note', '', '@name'],
        test: ['over', 'empty', 'is', 'has'],
        value: ['10', 'left over', '', 'nut & bolt'],
        group: 'stage',
        hide: ['due', 'due', 'unknown'],
      },
      fields,
    );
    expect(address).toEqual({
      where: [
        { fieldKey: 'price', test: 'over', value: '10' },
        { fieldKey: 'note', test: 'empty', value: '' },
        { fieldKey: '@name', test: 'has', value: 'nut & bolt' },
      ],
      groupBy: 'stage',
      hidden: ['due'],
      ignored: 0,
    });
    const again = new URLSearchParams(gridQuery(address));
    const raw = Object.fromEntries(
      [...new Set(again.keys())].map((key) => [key, again.getAll(key)]),
    );
    expect(readGridAddress({ ...raw, group: raw.group?.[0] }, fields)).toEqual(address);
  });
  it('leaves out what does not fit the column, and says that it did', () => {
    const address = readGridAddress(
      {
        column: ['price', 'price', 'due', 'gone', 'stage'],
        test: ['over', 'has', 'is', 'is', 'over'],
        value: ['cheap', '1', '31.02.2026', 'x', 'New'],
        group: 'note',
      },
      fields,
    );
    expect(address).toEqual({ where: [], hidden: [], ignored: 5 });
  });
  it('still opens an address made before there were several filters', () => {
    expect(readGridAddress({ field: 'price', equals: '10' }, fields).where).toEqual([
      { fieldKey: 'price', test: 'is', value: '10' },
    ]);
  });
  it('asks only for a day that exists, and for a question its column has', () => {
    const ask = (fieldKey: string, test: 'is' | 'over', value: string) =>
      conditionField(fields, { fieldKey, test, value });
    expect(ask('due', 'over', '2026-02-31')).toBeNull();
    expect(ask('due', 'over', '2026-02-28')).not.toBeNull();
    expect(ask('price', 'is', '1e999')).toBeNull();
    expect(ask('note', 'is', 'x'.repeat(201))).toBeNull();
    expect(testsFor('boolean')).not.toContain('over');
  });
});

describe('ready-made tables', () => {
  it.each(['en', 'uz', 'ru'] as const)('can be saved as they are in %s', (language) => {
    for (const template of TABLE_TEMPLATES)
      expect(
        validateObjectSchema({
          slug: 'record_x',
          fields: templateShape(template, textIn(language)),
          relations: [],
        }),
      ).toEqual([]);
  });
});
