// ADR-060: cost and quality per assistant, as the real roles. Generated data only. Written for CI's
// database run; it has not been run here. Only someone who may view usage reads it, and another company's
// runs never appear.
import { AppError } from '@ensemus/application';
import { listAssistantScorecards } from '@ensemus/application/assistant-scorecards';
import { openAppDatabase, type TenantContext } from '@ensemus/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

describe('assistant scorecards', () => {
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
  afterAll(async () => {
    await web?.close();
  });

  it('is read only by someone who may view usage', async () => {
    await expect(listAssistantScorecards(web.db, member, 30)).rejects.toSatisfy(
      (error: unknown) => error instanceof AppError && error.code === 'FORBIDDEN',
    );
    await expect(listAssistantScorecards(web.db, owner, 30)).resolves.toEqual([]);
    await expect(listAssistantScorecards(web.db, people.b.owner.context, 30)).resolves.toEqual([]);
  });
});
