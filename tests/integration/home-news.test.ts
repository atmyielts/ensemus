// What Home says is new since someone was last there (0821). It never names work they cannot read now, and
// when someone was last here is theirs alone to see.
import { randomUUID } from 'node:crypto';
import { assignContributor, createWorkUnit, setOwner, unassign } from '@ensemus/application';
import { getHomeNews } from '@ensemus/application/home';
import { openAppDatabase, withTenantTx, type TenantContext } from '@ensemus/database';
import { homeVisits } from '@ensemus/database/product';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const MINUTE = 60 * 1000;

describe('what is new on Home', () => {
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

  const handed = async (person: TenantContext) =>
    (await getHomeNews(web.db, person)).handed.map((work) => work.id);

  it('drops work taken away again, and never shows it to anyone else', async () => {
    const work = await createWorkUnit(web.db, owner, {
      title: `Generated ${randomUUID()}`,
      classification: 'restricted',
    });
    await assignContributor(web.db, owner, { id: work.id, membershipId: member.membershipId });
    expect(await handed(member)).toContain(work.id);
    expect(await handed(people.a.admin.context)).not.toContain(work.id);
    expect(await handed(people.b.owner.context)).not.toContain(work.id);
    await unassign(web.db, owner, { id: work.id, membershipId: member.membershipId });
    expect(await handed(member)).not.toContain(work.id);
  });

  it('keeps when someone was here to themselves', async () => {
    await getHomeNews(web.db, member);
    const visible = (person: TenantContext) =>
      withTenantTx(web.db, person, (tx) =>
        tx.select({ membershipId: homeVisits.membershipId }).from(homeVisits),
      );
    expect(await visible(member)).toEqual([{ membershipId: member.membershipId }]);
    for (const other of [owner, people.a.admin.context, people.b.owner.context])
      expect((await visible(other)).map((row) => row.membershipId)).not.toContain(
        member.membershipId,
      );
  });

  it('says once that work was handed over, and whether it is now theirs to answer for', async () => {
    const work = await createWorkUnit(web.db, owner, { title: `Generated ${randomUUID()}` });
    await assignContributor(web.db, owner, { id: work.id, membershipId: member.membershipId });
    await setOwner(web.db, owner, {
      id: work.id,
      expectedVersion: 1,
      ownerMembershipId: member.membershipId,
    });
    const mine = (await getHomeNews(web.db, member)).handed.filter((item) => item.id === work.id);
    expect(mine).toMatchObject([{ title: work.title, isOwner: true }]);
  });

  it('moves "since" to the end of the last visit, and not while the same visit goes on', async () => {
    const person = people.b.owner.context;
    const start = Date.now() + 10 * MINUTE;
    const first = await getHomeNews(web.db, person, new Date(start));
    const refreshed = await getHomeNews(web.db, person, new Date(start + 20 * MINUTE));
    expect(refreshed.since).toEqual(first.since);
    const later = await getHomeNews(web.db, person, new Date(start + 120 * MINUTE));
    expect(later.since).toEqual(new Date(start + 20 * MINUTE));
    // A slower tab answering late does not take the visit back in time.
    await getHomeNews(web.db, person, new Date(start));
    const again = await getHomeNews(web.db, person, new Date(start + 125 * MINUTE));
    expect(again.since).toEqual(later.since);
  });
});
