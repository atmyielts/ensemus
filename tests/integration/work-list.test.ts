// The work list, board and calendar (WORK-08). The refusals come first: work someone cannot read is in no
// row, no column count and no day, whichever filter asks for it.
import { randomUUID } from 'node:crypto';
import {
  AppError,
  createClient,
  createProject,
  createWorkUnit,
  getWorkBoard,
  getWorkUnit,
  listWorkDueBetween,
  listWorkOverview,
  listWorkUnits,
  transitionWorkUnit,
  weekAround,
} from '@ensemus/application';
import { openAppDatabase, type TenantContext } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const DAY = 24 * 60 * 60 * 1000;

describe('finding work', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
  });
  afterAll(() => web?.close());

  const today = () => new Date(new Date().toISOString().slice(0, 10));
  const ids = (page: { items: readonly { id: string }[] }) => page.items.map((item) => item.id);

  it('keeps hidden work out of the list, every column count and the calendar', async () => {
    const word = `hidden-${randomUUID()}`;
    const hidden = await createWorkUnit(web.db, owner, {
      title: word,
      classification: 'restricted',
      dueAt: today(),
    });
    const filter = { text: word };
    const days = { from: new Date(today().getTime() - DAY), to: new Date(today().getTime() + DAY) };
    expect(ids(await listWorkOverview(web.db, owner, filter))).toEqual([hidden.id]);
    for (const outsider of [member, people.a.admin.context, people.b.owner.context]) {
      expect(ids(await listWorkOverview(web.db, outsider, filter))).toEqual([]);
      const named = { ownerMembershipId: owner.membershipId };
      expect(ids(await listWorkOverview(web.db, outsider, named))).not.toContain(hidden.id);
      const board = await getWorkBoard(web.db, outsider, filter);
      expect(board.map((column) => column.total)).toEqual(board.map(() => 0));
      expect(ids(await listWorkDueBetween(web.db, outsider, { ...days, filter }))).toEqual([]);
    }
    const board = await getWorkBoard(web.db, owner, filter);
    expect(board.find((column) => column.status === 'queued')).toMatchObject({ total: 1 });
    expect(ids(await listWorkDueBetween(web.db, owner, { ...days, filter }))).toEqual([hidden.id]);
  });

  it('filters by owner, client, project and due date, and reads search words literally', async () => {
    const client = await createClient(web.db, owner, { displayName: `Client ${randomUUID()}` });
    const project = await createProject(web.db, owner, {
      name: `Project ${randomUUID()}`,
      clientId: client!.id,
    });
    const mark = randomUUID();
    const late = await createWorkUnit(web.db, owner, {
      title: `100%_done ${mark}`,
      projectId: project!.id,
      dueAt: new Date(today().getTime() - 30 * DAY),
    });
    const soon = await createWorkUnit(web.db, owner, {
      title: `1000 done ${mark}`,
      ownerMembershipId: member.membershipId,
      dueAt: new Date(weekAround(new Date()).to.getTime() - DAY),
    });
    const list = async (filter: Parameters<typeof listWorkUnits>[2]) =>
      ids(await listWorkUnits(web.db, owner, { text: mark, ...filter }));
    expect(await list({ clientId: client!.id })).toEqual([late.id]);
    expect(await list({ projectId: project!.id })).toEqual([late.id]);
    expect(await list({ ownerMembershipId: member.membershipId })).toEqual([soon.id]);
    expect(await list({ due: 'overdue' })).toEqual([late.id]);
    expect(await list({ due: 'week' })).toEqual([soon.id]);
    expect(await list({ text: `100%_DONE ${mark}` })).toEqual([late.id]);
  });

  it('pages through each order without losing or repeating anything', async () => {
    const mark = randomUUID();
    const dues = [null, today(), new Date(today().getTime() + DAY), today(), null];
    const made: string[] = [];
    for (const [index, dueAt] of dues.entries()) {
      const work = await createWorkUnit(web.db, owner, {
        title: `Paged ${index} ${mark}`,
        ...(dueAt ? { dueAt } : {}),
      });
      if (index % 2)
        await transitionWorkUnit(web.db, owner, { id: work.id, expectedVersion: 1, to: 'ready' });
      made.push(work.id);
    }
    const [a, b, c, d, e] = made;
    const expected = { newest: [e, d, c, b, a], due: [d, b, c, e, a], status: [d, b, e, c, a] };
    for (const sort of ['newest', 'due', 'status'] as const) {
      const seen: string[] = [];
      let cursor: string | null = null;
      do {
        const page: Awaited<ReturnType<typeof listWorkUnits>> = await listWorkUnits(web.db, owner, {
          text: mark,
          sort,
          limit: 2,
          ...(cursor ? { cursor } : {}),
        });
        seen.push(...ids(page));
        cursor = page.nextCursor;
      } while (cursor);
      expect(seen, sort).toEqual(expected[sort]);
    }
  });

  it('refuses a place in one order used in another', async () => {
    const mark = randomUUID();
    for (let at = 0; at < 2; at += 1)
      await createWorkUnit(web.db, owner, { title: `Cursor ${mark}` });
    const page = await listWorkUnits(web.db, owner, { text: mark, sort: 'due', limit: 1 });
    for (const sort of ['status', 'newest'] as const)
      await expect(
        listWorkUnits(web.db, owner, { sort, cursor: page.nextCursor! }),
      ).rejects.toEqual(new AppError('INVALID_INPUT'));
  });

  it('says who may move a card by the same rule the service enforces', async () => {
    const work = await createWorkUnit(web.db, owner, { title: `Card ${randomUUID()}` });
    const card = async (viewer: TenantContext) =>
      (await listWorkOverview(web.db, viewer, { text: work.title })).items[0];
    expect(await card(owner)).toMatchObject({ canChange: true, isHeldUp: false });
    expect(await card(member)).toMatchObject({ canChange: false });
    await expect(
      transitionWorkUnit(web.db, member, { id: work.id, expectedVersion: 1, to: 'ready' }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect((await getWorkUnit(web.db, owner, work.id)).status).toBe('queued');
  });
});
