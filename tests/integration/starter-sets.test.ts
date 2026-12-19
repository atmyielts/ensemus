// ADR-047 and 0866: example companies, as the real roles. Generated data only. Written for CI's database run;
// it has not been run here.
import { AppError, listWorkUnits } from '@ensemus/application';
import { addStarter, listStarters, removeStarter } from '@ensemus/application/starters';
import { openAppDatabase, withTenantTx } from '@ensemus/database';
import { starterSets } from '@ensemus/database/product';
import { STARTER_SETS } from '@ensemus/domain/starters';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('example companies', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
  });
  afterAll(async () => {
    await web?.close();
  });

  it('adds one, once, with its work, and removes it by cancelling and archiving', async () => {
    const owner = people.a.owner.context;
    const added = await addStarter(web.db, owner, { kind: 'shop' });
    expect((await listStarters(web.db, owner)).map((row) => row.id)).toContain(added.id);
    const work = await listWorkUnits(web.db, owner, { projectId: added.projectId });
    expect(work.items).toHaveLength(STARTER_SETS.shop.work.length);
    await refusedWith('STARTER_ALREADY_ADDED', addStarter(web.db, owner, { kind: 'shop' }));

    const outcome = await removeStarter(web.db, owner, added.id);
    expect(outcome).toEqual({ removed: true, leftAsItWas: [] });
    expect((await listStarters(web.db, owner)).some((row) => row.id === added.id)).toBe(false);
    // Removed, so it can be added again.
    const again = await addStarter(web.db, owner, { kind: 'shop' });
    await removeStarter(web.db, owner, again.id);
  });

  it('refuses a member, an unknown kind and another company’s set', async () => {
    const member = people.a.member.context;
    await refusedWith('FORBIDDEN', addStarter(web.db, member, { kind: 'agency' }));
    await refusedWith(
      'INVALID_INPUT',
      addStarter(web.db, people.a.owner.context, { kind: 'bank' }),
    );
    const theirs = await addStarter(web.db, people.b.owner.context, { kind: 'clinic' });
    await refusedWith('NOT_FOUND', removeStarter(web.db, people.a.owner.context, theirs.id));
    await removeStarter(web.db, people.b.owner.context, theirs.id);
  });

  it('lets the database refuse a member who writes a set directly', async () => {
    const member = people.a.member.context;
    const owner = people.a.owner.context;
    const added = await addStarter(web.db, owner, { kind: 'agency' });
    await expect(
      withTenantTx(web.db, member, (tx) =>
        tx.insert(starterSets).values({
          organizationId: member.organizationId,
          kind: 'clinic',
          installedByMembershipId: member.membershipId,
          projectId: added.projectId,
          clientIds: [added.projectId],
          workIds: [added.projectId],
        }),
      ),
    ).rejects.toThrow();
    await removeStarter(web.db, owner, added.id);
  });
});
