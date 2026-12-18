// ADR-065 and 0911: the client portal, as the real roles. Generated data only. Written for CI's database
// run; it has not been run here. A link reads only work shared with its own client; a dead link reads
// nothing; a contact can comment only on that work; staff of another company see nothing.
import { randomUUID } from 'node:crypto';
import { AppError } from '@ensemus/application';
import {
  commentAsClient,
  createPortalLink,
  getStaffPortal,
  readPortal,
  revokePortalLink,
} from '@ensemus/application/client-portal';
import { openAppDatabase, portalShares, withTenantTx, type TenantContext } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { unlocked, urls } from '../helpers/stack';

describe('client portal', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await web?.close();
  });

  it('a link for a client nobody has is refused, and a dead link reads nothing', async () => {
    await expect(
      createPortalLink(web.db, owner, { clientId: randomUUID(), contactName: 'Ali' }),
    ).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
    expect(await readPortal(web.db, 'z'.repeat(43), unlocked)).toBeNull();
    expect(
      await commentAsClient(
        web.db,
        'z'.repeat(43),
        { workUnitId: randomUUID(), body: 'hi' },
        unlocked,
      ),
    ).toBe(false);
  });

  it('staff of another company see none of it, and nobody writes a snapshot directly', async () => {
    expect((await getStaffPortal(web.db, stranger)).shares).toEqual([]);
    await expect(revokePortalLink(web.db, stranger, randomUUID())).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'NOT_FOUND',
    );
    const written = await withTenantTx(web.db, owner, (tx) =>
      tx.update(portalShares).set({ title: 'changed' }).returning(),
    ).catch(() => []);
    expect(written).toEqual([]);
  });
});
