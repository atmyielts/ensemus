// ADR-069 and 0912: Payme and Click links inside work, as the real roles. Generated data only; no merchant
// account is real and nothing calls Payme or Click. Written for CI's database run; it has not been run here.
import { randomUUID } from 'node:crypto';
import { AppError, createWorkUnit } from '@ensemus/application';
import {
  draftPaymentLink,
  listPaymentLinks,
  setPaymentLinkSettings,
} from '@ensemus/application/invoice-payment-drafts';
import { openAppDatabase, type TenantContext } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );

describe('payment links inside work', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
  });
  afterAll(async () => {
    await web?.close();
  });

  it('IDs are set only by someone who manages billing', async () => {
    await refusedWith(
      'FORBIDDEN',
      setPaymentLinkSettings(web.db, member, {
        paymeMerchantId: 'TESTMERCHANT1',
        returnUrl: 'https://example.test/paid',
      }),
    );
    await setPaymentLinkSettings(web.db, owner, {
      paymeMerchantId: 'TESTMERCHANT1',
      returnUrl: 'https://example.test/paid',
    });
  });

  it('a link is drafted on the company’s own work, and seen only there', async () => {
    const work = await createWorkUnit(web.db, owner, {
      title: `Invoice ${randomUUID().slice(0, 6)}`,
    });
    const { link } = await draftPaymentLink(web.db, owner, {
      workUnitId: work.id,
      provider: 'payme',
      amountSom: '150000',
      description: 'Invoice 7',
    });
    expect(link.startsWith('https://checkout.paycom.uz/')).toBe(true);
    await refusedWith(
      'NOT_FOUND',
      draftPaymentLink(web.db, stranger, {
        workUnitId: work.id,
        provider: 'payme',
        amountSom: '1',
        description: 'x',
      }),
    );
    expect(await listPaymentLinks(web.db, stranger)).toEqual([]);
    await refusedWith(
      'INVALID_STATE',
      draftPaymentLink(web.db, owner, {
        workUnitId: work.id,
        provider: 'click',
        amountSom: '100',
        description: 'x',
      }),
    );
  });
});
