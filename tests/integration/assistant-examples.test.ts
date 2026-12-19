// ADR-056 and 0904: saved example tasks, as the real roles. Generated data only. Written for CI's database
// run; it has not been run here. Only an admin saves examples and asks for checks; the worker alone
// records results; no company sees another's.
import { AppError } from '@ensemus/application';
import { createAgentDraft } from '@ensemus/application/agent-drafts';
import {
  getAssistantExamples,
  requestExampleTrial,
  runExampleTrials,
  saveAssistantExample,
} from '@ensemus/application/assistant-examples';
import { createRuntimeProductPorts } from '@ensemus/application/product-runtime';
import {
  exampleTrials,
  openAppDatabase,
  withTenantTx,
  type TenantContext,
} from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { ASSISTANT_TEMPLATES, templateRole } from '@ensemus/domain/assistant-templates';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEST_TRUST } from '../../packages/application/src/ai/evaluation-attestation.test-support';
import { makeTwoTenants } from '../helpers/product';
import { urls } from '../helpers/stack';

const refusedWith = (code: string, work: Promise<unknown>) =>
  expect(work).rejects.toSatisfy(
    (error: unknown) => error instanceof AppError && error.code === code,
  );
const example = {
  name: 'Draft a note',
  task: 'Read the work and draft a note',
  steps: [{ toolId: 'work.read', dataClass: 'internal' }],
  expect: 'works',
  citesEvidence: true,
};

describe('example tasks', () => {
  let web: ReturnType<typeof openAppDatabase>;
  let worker: ReturnType<typeof openAppDatabase>;
  let people: Awaited<ReturnType<typeof makeTwoTenants>>;
  let owner: TenantContext;
  let member: TenantContext;
  let stranger: TenantContext;
  let draftId = '';

  beforeAll(async () => {
    web = openAppDatabase(urls.app());
    worker = openAppDatabase(urls.worker());
    people = await makeTwoTenants(web.db);
    owner = people.a.owner.context;
    member = people.a.member.context;
    stranger = people.b.owner.context;
    const template = ASSISTANT_TEMPLATES[0]!;
    const draft = await createAgentDraft(
      web.db,
      owner,
      createRuntimeProductPorts(web.db, { evaluationTrust: TEST_TRUST }),
      {
        name: 'Examples draft',
        answers: {
          ...template.answers,
          // A budget, so the draft compiles to a spec the check can read.
          maxCostMicros: 1_000_000,
          role: templateRole(template),
          boundaries: [...template.answers.boundaries],
          toolIds: [...template.answers.toolIds],
          dataClasses: [...template.answers.dataClasses],
          knowledgeSourceIds: [],
          ownerMembershipId: owner.membershipId,
        },
      },
    );
    draftId = draft.id;
  });
  afterAll(async () => {
    await worker?.close();
    await web?.close();
  });

  it('is saved only by an admin of the draft’s company', async () => {
    await refusedWith('FORBIDDEN', saveAssistantExample(web.db, member, { draftId, example }));
    await refusedWith('NOT_FOUND', saveAssistantExample(web.db, stranger, { draftId, example }));
    await refusedWith(
      'INVALID_INPUT',
      saveAssistantExample(web.db, owner, { draftId, example: {} }),
    );
    await saveAssistantExample(web.db, owner, { draftId, example });
  });

  it('is checked by the worker, once, with nothing published to compare', async () => {
    await requestExampleTrial(web.db, owner, draftId);
    expect(
      await runExampleTrials(worker.db, createServiceContext(people.b.organizationId), new Date()),
    ).toBe(0);
    expect(
      await runExampleTrials(worker.db, createServiceContext(people.a.organizationId), new Date()),
    ).toBe(1);
    const view = await getAssistantExamples(web.db, owner, draftId);
    expect(view.trials[0]?.results?.[0]).toMatchObject({ change: 'new' });
  });

  it('keeps results from being written at the web tier', async () => {
    const updated = await withTenantTx(web.db, owner, (tx) =>
      tx.update(exampleTrials).set({ status: 'errored', finishedAt: new Date() }).returning(),
    ).catch(() => []);
    expect(updated).toEqual([]);
  });
});
