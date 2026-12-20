// ADR-077 and 0938: a person's own Home and pages, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import {
  changePage,
  createPage,
  deletePage,
  getMyHome,
  getPage,
  listPages,
  resetHome,
  saveNote,
  savePageDetails,
  tickNote,
} from '@ensemus/application/pages';
import { openAppDatabase, withTenantTx, type TenantContext } from '@ensemus/database';
import { pages } from '@ensemus/database/product';
import { createServiceContext } from '@ensemus/database/service';
import { PAGE_LIMITS, STANDARD_HOME } from '@ensemus/domain/pages';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('own Home and pages', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let admin: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    admin = people.a.admin.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  const make = (person: TenantContext, title = `Generated ${randomUUID()}`) =>
    createPage(web.db, person, { title, requestKey: randomUUID() });
  const seen = (person: TenantContext, id: string) =>
    withTenantTx(web.db, person, (tx) =>
      tx.select({ id: pages.id }).from(pages).where(eq(pages.id, id)),
    );
  const share = async (person: TenantContext, id: string, visibility: 'private' | 'company') => {
    const page = await getPage(web.db, person, id);
    await savePageDetails(web.db, person, {
      id,
      version: page.version,
      title: page.title,
      visibility,
    });
  };

  it('starts from the standard Home, keeps a person’s changes to them, and goes back', async () => {
    expect(await getMyHome(web.db, member)).toMatchObject({
      id: null,
      version: 0,
      blocks: STANDARD_HOME,
    });
    await changePage(web.db, member, {
      page: 'home',
      version: 0,
      change: { do: 'down', id: 'work' },
    });
    const changed = await getMyHome(web.db, member);
    expect(changed.version).toBe(1);
    expect(changed.blocks.map((block) => block.id)).toEqual(['assistant', 'news', 'work', 'pulse']);
    expect((await getMyHome(web.db, owner)).blocks).toEqual(STANDARD_HOME);
    // A change made over what is no longer there is refused, and changes nothing.
    await refusedWith(
      'VERSION_CONFLICT',
      changePage(web.db, member, { page: 'home', version: 0, change: { do: 'hide', id: 'news' } }),
    );
    expect(await getMyHome(web.db, member)).toEqual(changed);
    await resetHome(web.db, member);
    await resetHome(web.db, member);
    expect((await getMyHome(web.db, member)).id).toBeNull();
  });

  it('makes one page from one form, and keeps a note over what it was', async () => {
    const form = { title: 'Generated plan', requestKey: randomUUID() };
    const { id } = await createPage(web.db, member, form);
    expect(await createPage(web.db, member, form)).toEqual({ id });
    const note = { page: id, blockId: 'first-note' };
    await saveNote(web.db, member, { ...note, was: '', text: '[ ] send\r\n' });
    await saveNote(web.db, member, { ...note, was: '', text: '[ ] send' });
    await refusedWith(
      'VERSION_CONFLICT',
      saveNote(web.db, member, { ...note, was: '', text: 'something else' }),
    );
    await tickNote(web.db, member, { ...note, line: 0, said: 'send', done: true });
    const page = await getPage(web.db, member, id);
    expect(page.blocks).toEqual([{ id: 'first-note', kind: 'note', text: '[x] send' }]);
    expect(page.version).toBe(3);
    await deletePage(web.db, member, id);
    await refusedWith('NOT_FOUND', getPage(web.db, member, id));
  });

  it('keeps a private page from everyone, an owner and an admin too', async () => {
    const { id } = await make(member);
    for (const other of [owner, admin, stranger]) {
      await refusedWith('NOT_FOUND', getPage(web.db, other, id));
      await refusedWith('NOT_FOUND', deletePage(web.db, other, id));
      expect(await seen(other, id)).toEqual([]);
      const listed = await listPages(web.db, other);
      expect([...listed.mine, ...listed.shared].map((page) => page.id)).not.toContain(id);
    }
    expect(await seen(member, id)).toEqual([{ id }]);
  });

  it('lets colleagues read a shared page and nobody else change it, until it is private again', async () => {
    const { id } = await make(member);
    await changePage(web.db, member, {
      page: id,
      version: 1,
      change: {
        do: 'add',
        block: { id: 'hidden-note', kind: 'note', text: 'Not yet', hidden: true },
      },
    });
    await share(member, id, 'company');
    const read = await getPage(web.db, admin, id);
    expect(read).toMatchObject({ isMine: false, visibility: 'company' });
    expect(read.blocks.map((block) => block.id)).toEqual(['first-note']);
    expect((await listPages(web.db, owner)).shared.map((page) => page.id)).toContain(id);
    await refusedWith('NOT_FOUND', getPage(web.db, stranger, id));
    await refusedWith(
      'NOT_FOUND',
      changePage(web.db, admin, {
        page: id,
        version: read.version,
        change: { do: 'remove', id: 'first-note' },
      }),
    );
    await refusedWith('NOT_FOUND', deletePage(web.db, owner, id));
    await share(member, id, 'private');
    await refusedWith('NOT_FOUND', getPage(web.db, admin, id));
  });

  it('holds the same in the database, below the service', async () => {
    const { id } = await make(member);
    await share(member, id, 'company');
    const over = (person: TenantContext) =>
      withTenantTx(web.db, person, async (tx) => {
        const changed = await tx
          .update(pages)
          .set({ title: 'Taken', version: sql`${pages.version} + 1` })
          .where(eq(pages.id, id));
        const removed = await tx.delete(pages).where(eq(pages.id, id));
        return [changed.rowCount, removed.rowCount];
      });
    for (const other of [owner, admin, stranger]) expect(await over(other)).toEqual([0, 0]);
    const born = (
      person: TenantContext,
      ownerMembershipId: string,
      values: Partial<typeof pages.$inferInsert> = {},
    ) =>
      withTenantTx(web.db, person, (tx) =>
        tx.insert(pages).values({
          organizationId: person.organizationId,
          ownerMembershipId,
          kind: 'page',
          title: 'Generated',
          blocks: [],
          ...values,
        }),
      );
    // Nobody makes a page in someone else's name, a Home others can read, or a page past its size.
    await expect(born(owner, member.membershipId)).rejects.toThrow();
    await expect(
      born(admin, admin.membershipId, { kind: 'home', title: '', visibility: 'company' }),
    ).rejects.toThrow();
    await expect(
      born(admin, admin.membershipId, { blocks: Array.from({ length: 41 }, () => ({})) }),
    ).rejects.toThrow();
    await expect(
      born(admin, admin.membershipId, { blocks: [{ text: 'x'.repeat(PAGE_LIMITS.bytes) }] }),
    ).rejects.toThrow();
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx
          .update(pages)
          .set({ ownerMembershipId: owner.membershipId, version: sql`${pages.version} + 1` })
          .where(eq(pages.id, id)),
      ),
    ).rejects.toThrow();
    // A save that does not say it follows the last one is refused.
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx.update(pages).set({ title: 'Over it' }).where(eq(pages.id, id)),
      ),
    ).rejects.toThrow();
    // Neither a service at the web login nor the platform worker reads any page, shared ones included.
    const service = createServiceContext(people.a.organizationId);
    for (const database of [web.db, worker.db])
      expect(await withTenantTx(database, service, (tx) => tx.select().from(pages))).toEqual([]);
  });

  it('stops at as many pages as one person may keep', async () => {
    const kept = (await listPages(web.db, admin)).mine.length;
    for (let index = kept; index < PAGE_LIMITS.pagesPerPerson; index += 1) await make(admin);
    await refusedWith('TOO_MANY_PAGES', make(admin));
  });
});
