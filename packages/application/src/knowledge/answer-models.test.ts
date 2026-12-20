import type { AppDatabase, TenantContext } from '@ensemus/database';
import { protocolForPurpose } from '@ensemus/domain/knowledge-models';
import { describe, expect, it, vi } from 'vitest';

// A real tenant context is made only from a real membership, so the transaction around the reads is a double.
vi.mock('@ensemus/database', async (original) => ({
  ...(await original<typeof import('@ensemus/database')>()),
  withTenantTx: (database: { use: unknown }, _context: unknown, work: (tx: unknown) => unknown) =>
    work(database.use),
}));
import { chooseAnswerModel, listAnswerModels, type AnswerModelChoice } from './answer-models';

const bounds = {
  maxCalls: 3,
  maxInputTokens: 9000,
  maxOutputTokens: 400,
  maxTotalTokens: 20000,
  maxCostMicros: 5000,
  timeoutSeconds: 120,
};
const choice = (
  approvalId: string,
  maxClassification: AnswerModelChoice['maxClassification'],
): AnswerModelChoice => ({ approvalId, models: [approvalId], maxClassification, bounds });

describe('the approval a question uses', () => {
  it('is the only one that covers the question, with that approval’s own limits', () => {
    expect(
      chooseAnswerModel([choice('low', 'internal'), choice('high', 'restricted')], {
        classification: 'confidential',
      }),
    ).toEqual({ approvalId: 'high', bounds });
  });

  it('is refused when nothing is approved, or nothing for a question this private', () => {
    for (const choices of [[], [choice('low', 'internal')]])
      expect(() => chooseAnswerModel(choices, { classification: 'restricted' })).toThrow(
        expect.objectContaining({ code: 'KNOWLEDGE_NO_MODEL' }),
      );
  });

  it('is the person’s choice when several would do, and never a guess', () => {
    const several = [choice('one', 'restricted'), choice('two', 'restricted')];
    expect(
      chooseAnswerModel(several, { classification: 'internal', approvalId: 'two' }).approvalId,
    ).toBe('two');
    expect(() => chooseAnswerModel(several, { classification: 'internal' })).toThrow(
      expect.objectContaining({ code: 'KNOWLEDGE_MODEL_NOT_CHOSEN' }),
    );
  });

  it('never swaps a choice that does not cover the question, or is not offered, for another', () => {
    const choices = [choice('low', 'internal'), choice('high', 'restricted')];
    for (const approvalId of ['low', 'someone-elses'])
      expect(() =>
        chooseAnswerModel(choices, { classification: 'restricted', approvalId }),
      ).toThrow(expect.objectContaining({ code: 'KNOWLEDGE_MODEL_NOT_CHOSEN' }));
  });
});

/** Rows as the join returns them. The SQL conditions themselves are proved by the integration suite. */
const row = (
  approvalId: string,
  alias: string,
  over: { most?: string; purposes?: string[]; testedVersion?: number } = {},
) => ({
  approval: {
    id: approvalId,
    purposes: over.purposes ?? ['answer'],
    maxClassification: over.most ?? 'internal',
    approvedByMembershipId: 'not-for-everyone',
    ...bounds,
  },
  qualification: {
    id: `test-of-${alias}`,
    profileId: alias,
    profileVersion: over.testedVersion ?? 1,
    purpose: 'answer',
    protocol: protocolForPurpose('answer'),
    state: 'passed',
    dimension: null,
    vectorSpaceVersion: null,
  },
  profile: {
    id: alias,
    alias,
    version: 1,
    allowedPurposes: ['answer'],
    secretRef: 'not-for-anyone',
  },
});
async function listed(rows: ReturnType<typeof row>[], active = true) {
  const tx = {
    select: (fields: Record<string, unknown>) => {
      const chain: Record<string, unknown> = {
        for: async () => (active ? [{ id: 'member' }] : []),
        orderBy: async () => ('approval' in fields ? rows : []),
      };
      for (const step of ['from', 'innerJoin', 'where']) chain[step] = () => chain;
      return chain;
    },
  };
  return listAnswerModels(
    { use: tx } as unknown as AppDatabase,
    {
      actorType: 'user',
      organizationId: '610b8d13-bc17-4bf2-a350-c2ab6f54da19',
      membershipId: 'c0909f38-42c3-4337-a9fa-d64f9c33d35d',
    } as unknown as TenantContext,
  );
}

describe('the models a person may ask', () => {
  it('gives a name, a level and limits, and nothing else about the approval or the model', async () => {
    expect(await listed([row('a', 'House model')])).toEqual([
      { approvalId: 'a', models: ['House model'], maxClassification: 'internal', bounds },
    ]);
  });

  it('leaves out an approval for something else, and a model changed since its test', async () => {
    expect(
      await listed([
        row('a', 'One', { purposes: ['embed'] }),
        row('b', 'Two', { testedVersion: 2 }),
      ]),
    ).toEqual([]);
  });

  it('shows the same model once, under the approval for the most private questions', async () => {
    const found = await listed([
      row('lasts-longest', 'One'),
      row('more-private', 'One', { most: 'confidential' }),
      row('another', 'Two'),
    ]);
    expect(found.map((value) => value.approvalId)).toEqual(['more-private', 'another']);
  });

  it('names every model one approval covers', async () => {
    expect((await listed([row('a', 'One'), row('a', 'Two')]))[0]?.models).toEqual(['One', 'Two']);
  });

  it('is closed to someone who is no longer a member', async () => {
    await expect(listed([row('a', 'One')], false)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });
});
