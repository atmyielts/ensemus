// Asking on the Knowledge page, from the form to the request the worker answers. The database, the model
// and the sign-in are doubles. The same path over a real database is in knowledge-model-jobs.test.ts.
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { answerRefusalWords, meaningSearchWords } from '../../apps/web/src/lib/knowledge-refusal';
import { messageFor } from '../../apps/web/src/lib/messages';
import { repoRoot } from '../helpers/stack';

const seen = vi.hoisted(() => ({
  listAnswerModels: vi.fn(),
  askQuestion: vi.fn(),
  form: vi.fn((_props: unknown) => null),
  role: 'member',
  requestDocumentModelJob: vi.fn(),
  runKnowledgeModelJob: vi.fn(),
  failKnowledgeAnswer: vi.fn(),
  rows: [] as unknown[][],
}));
vi.mock('@ensemus/application', async (original) => ({
  ...(await original<typeof import('@ensemus/application')>()),
  runIdempotent: async (database: unknown, _context: unknown, _key: unknown, perform: Perform) => ({
    kind: 'done',
    body: await perform(database),
  }),
}));
vi.mock('@ensemus/application/knowledge/answer-models', async (original) => ({
  ...(await original<typeof import('@ensemus/application/knowledge/answer-models')>()),
  listAnswerModels: seen.listAnswerModels,
}));
vi.mock('@ensemus/application/knowledge/answers', () => ({
  askQuestion: seen.askQuestion,
  failKnowledgeAnswer: seen.failKnowledgeAnswer,
}));
vi.mock('@ensemus/application/ai-knowledge-model-jobs', () => ({
  runKnowledgeModelJob: seen.runKnowledgeModelJob,
}));
vi.mock('@ensemus/application/knowledge/model-jobs', () => ({
  requestDocumentModelJob: seen.requestDocumentModelJob,
}));
vi.mock('@ensemus/database', async (original) => ({
  ...(await original<typeof import('@ensemus/database')>()),
  withTenantTx: (_database: unknown, _context: unknown, work: (tx: unknown) => unknown) =>
    work({ select: () => ({ from: () => ({ where: async () => seen.rows.shift() ?? [] }) }) }),
}));
// The page and the action use the web app's own `@/` paths and its server, which only Next resolves.
const tenant = () => ({ database: {}, context: { role: seen.role } });
vi.mock('../../apps/web/src/server/api', () => ({ assertConnectorsEnabled: () => undefined }));
vi.mock('../../apps/web/src/server/runtime', () => ({
  getStore: () => ({}),
  getRuntime: () => ({ log: { error: () => undefined } }),
}));
vi.mock('../../apps/web/src/server/tenant', () => ({ requireTenant: async () => tenant() }));
// Nobody chose another language here, so the words come out in the English they are written in (ADR-075).
const english = vi.hoisted(() => async () => {
  const { ENGLISH } = await import('../../apps/web/src/lib/text');
  return {
    getText: async () => ENGLISH,
    titled: (title: string) => async () => ({ title: `${title} | Ensemus` }),
    inWords: async (state: unknown) => state,
  };
});
vi.mock('../../apps/web/src/server/language', english);
vi.mock('@/server/language', english);
vi.mock('@/lib/text', () => import('../../apps/web/src/lib/text'));
vi.mock('@/components/client-words', () => ({
  ClientWords: ({ children }: { children: unknown }) => children,
}));
vi.mock('../../apps/web/src/server/knowledge-api', () => ({ grantInput: () => ({}) }));
vi.mock('../../apps/web/src/server/knowledge-ports', () => ({ getKnowledgeReadPorts: () => ({}) }));
vi.mock('@/lib/knowledge-input', () => ({ uploadMediaType: () => 'text/plain' }));
vi.mock('@/server/tenant', () => ({ requireTenant: async () => tenant() }));
vi.mock('@/server/knowledge-actions', () => ({ askKnowledgeAction: () => undefined }));
vi.mock('@/components/knowledge/ask-colleague', () => ({ AskColleague: () => null }));
vi.mock('@/components/knowledge-form', () => ({ KnowledgeForm: seen.form }));
vi.mock('@/components/ui', () => ({ PageHead: () => null }));
vi.mock('@/components/ui/label', () => ({ Label: () => null }));
vi.mock('../../apps/web/src/components/ui', () => ({ formatDateTime: () => '' }));
vi.mock('@/lib/knowledge-view', () => ({ safeKnowledgeSourceUrl: null, knowledgeCostLabel: null }));
vi.mock(
  '@/components/knowledge-view',
  () => import('../../apps/web/src/components/knowledge-view'),
);
vi.mock('../../apps/web/node_modules/next/cache.js', () => ({ revalidatePath: () => undefined }));
vi.mock('../../apps/web/node_modules/next/navigation.js', () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));
type Perform = (database: unknown) => Promise<unknown>;

const { askKnowledgeAction } = await import('../../apps/web/src/server/knowledge-actions');
const { default: AskPage } =
  await import('../../apps/web/src/app/o/[organizationId]/knowledge/ask/page');
const { createKnowledgeModelJobActivities } =
  await import('@ensemus/workflows/knowledge-model-job-activities');

const bounds = {
  maxCalls: 3,
  maxInputTokens: 9000,
  maxOutputTokens: 400,
  maxTotalTokens: 20000,
  maxCostMicros: 5000,
  timeoutSeconds: 120,
};
const model = (maxClassification: string, name = 'House model') => ({
  approvalId: randomUUID(),
  models: [name],
  maxClassification,
  bounds,
});
const organizationId = randomUUID(),
  answerId = randomUUID();
const ask = (fields: Record<string, string>) => {
  const form = new FormData();
  for (const [name, value] of Object.entries({
    organizationId,
    requestKey: randomUUID(),
    question: 'What is our notice period?',
    classification: 'internal',
    ...fields,
  }))
    form.set(name, value);
  return askKnowledgeAction({}, form);
};
beforeEach(() => {
  vi.clearAllMocks();
  seen.rows = [];
  seen.role = 'member';
  seen.askQuestion.mockResolvedValue({ answerId });
});

describe('asking a question on the page', () => {
  it('sends the company’s one approval with the question, within that approval’s own limits', async () => {
    const approved = model('confidential');
    seen.listAnswerModels.mockResolvedValue([approved]);
    await expect(ask({})).rejects.toThrow(`REDIRECT:/o/${organizationId}/knowledge/answers/`);
    expect(seen.askQuestion).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything(), {
      question: 'What is our notice period?',
      classification: 'internal',
      model: { approvalId: approved.approvalId, bounds },
    });
  });

  it('asks nobody and saves nothing without an approval, and keeps what was typed', async () => {
    for (const models of [[], [model('public')]]) {
      seen.listAnswerModels.mockResolvedValue(models);
      expect(await ask({})).toMatchObject({
        code: 'KNOWLEDGE_NO_MODEL',
        values: { question: 'What is our notice period?', classification: 'internal' },
      });
    }
    expect(seen.askQuestion).not.toHaveBeenCalled();
    expect(messageFor('KNOWLEDGE_NO_MODEL')).toMatch(/owner or admin to approve a model/);
  });

  it('uses the model the person chose when there are several, and asks when they chose none', async () => {
    const [one, two] = [model('restricted', 'One'), model('restricted', 'Two')];
    seen.listAnswerModels.mockResolvedValue([one, two]);
    expect(await ask({})).toMatchObject({ code: 'KNOWLEDGE_MODEL_NOT_CHOSEN' });
    expect(await ask({ answerModel: randomUUID() })).toMatchObject({
      code: 'KNOWLEDGE_MODEL_NOT_CHOSEN',
    });
    expect(seen.askQuestion).not.toHaveBeenCalled();
    await expect(ask({ answerModel: two!.approvalId })).rejects.toThrow('REDIRECT:');
    expect(seen.askQuestion.mock.calls[0]?.[2]).toMatchObject({
      model: { approvalId: two!.approvalId },
    });
  });
});

describe('the page', () => {
  const { renderToStaticMarkup } = createRequire(join(repoRoot, 'apps/web/package.json'))(
    'react-dom/server',
  ) as { renderToStaticMarkup(element: unknown): string };
  const open = async (models: ReturnType<typeof model>[]) => {
    seen.listAnswerModels.mockResolvedValue(models);
    const html = renderToStaticMarkup(
      await AskPage({ params: Promise.resolve({ organizationId }) }),
    );
    const { fields } = seen.form.mock.calls.at(-1)![0] as {
      fields: { name: string; help?: string; options?: { value: string; description: string }[] }[];
    };
    return { html, field: (name: string) => fields.find((field) => field.name === name) };
  };

  it('says who can approve a model when none is, and links only someone who can', async () => {
    const member = await open([]);
    expect(member.html).toMatch(/No AI model is approved/);
    expect(member.html).toMatch(/Ask an owner or admin/);
    expect(member.html).not.toContain('/settings/');
    expect(member.html).toContain(`/o/${organizationId}/knowledge/search`);
    seen.role = 'owner';
    expect((await open([])).html).toContain(`/o/${organizationId}/settings/models/workloads`);
  });

  it('adds nothing but the highest approved level when there is one model', async () => {
    const page = await open([model('confidential')]);
    expect(page.html).toBe('');
    expect(page.field('answerModel')).toBeUndefined();
    expect(page.field('classification')?.help).toMatch(/approved model is Confidential\.$/);
    expect((await open([model('restricted')])).field('classification')?.help).not.toMatch(
      /approved model is/,
    );
  });

  it('offers the choice when there are several, with the level each one takes', async () => {
    const several = [model('restricted', 'One'), model('internal', 'Two')];
    expect((await open(several)).field('answerModel')?.options).toEqual([
      {
        value: several[0]!.approvalId,
        label: 'One',
        description: 'For questions up to Restricted.',
      },
      { value: several[1]!.approvalId, label: 'Two', description: 'For questions up to Internal.' },
    ]);
  });
});

describe('the worker that answers it', () => {
  const activities = createKnowledgeModelJobActivities({
    database: {},
    activitySignal: () => AbortSignal.timeout(1000),
  } as unknown as Parameters<typeof createKnowledgeModelJobActivities>[0]);

  it('runs the approved request that came with the question', async () => {
    const jobId = randomUUID();
    seen.rows = [
      [{ requester: randomUUID(), state: 'queued' }],
      [{ id: jobId }],
      [{ state: 'answered' }],
    ];
    seen.runKnowledgeModelJob.mockResolvedValue({ state: 'completed', code: null });
    expect(await activities.answerQuestion({ organizationId, answerId })).toEqual({
      outcome: 'answered',
    });
    expect(seen.runKnowledgeModelJob.mock.calls[0]?.[1]).toMatchObject({ organizationId, jobId });
    expect(seen.failKnowledgeAnswer).not.toHaveBeenCalled();
  });

  it('still refuses one that came without an approval, and calls no model', async () => {
    seen.rows = [[{ requester: randomUUID(), state: 'queued' }], []];
    expect(await activities.answerQuestion({ organizationId, answerId })).toEqual({
      outcome: 'refused',
    });
    expect(seen.failKnowledgeAnswer.mock.calls[0]?.slice(2)).toEqual([
      answerId,
      'NO_APPROVED_MODEL',
    ]);
    expect(seen.runKnowledgeModelJob).not.toHaveBeenCalled();
  });
});

describe('what a person is told', () => {
  it('names the approval when that is what stopped an answer, and shows no code', () => {
    expect(answerRefusalWords('NO_APPROVED_MODEL')).toMatch(/owner or admin/);
    expect(answerRefusalWords('EGRESS_DENIED')).toBeNull();
    expect(answerRefusalWords('BUDGET_EXHAUSTED')).toMatch(/budget/);
  });

  it('does not say search by meaning is being set up when nobody approved it', () => {
    expect(meaningSearchWords('denied', 'NO_APPROVED_MODEL')).toMatch(/no AI model is approved/);
    expect(meaningSearchWords('denied', 'EGRESS_DENIED')).toMatch(/level of privacy/);
    expect(meaningSearchWords('pending', null)).toMatch(/still being set up/);
    expect(meaningSearchWords('embedded', null)).toBe('');
  });
});
