// Which AI models a person may ask a knowledge question of. Asking needs the id of a current `answer`
// approval, and only an owner or admin can list approvals, so this gives anyone who may ask the little
// they need: the model's name ("Name people will see"), the most private question it is approved for and
// the approval's own limits. It grants nothing: the request, the worker and the database check it all again.
import {
  modelOperationQualifications,
  modelProfiles,
  modelWorkloadApprovals,
  modelWorkloadProfiles,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
} from '@ensemus/database';
import {
  qualifiedFor,
  type ModelJobBounds,
  type QualifiedModelOperation,
} from '@ensemus/domain/knowledge-models';
import type { Classification } from '@ensemus/domain/policy';
import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm';
import { AppError } from '../errors';
import { pickBounds } from './model-jobs';
import { requireSearchPerson } from './retrieval';

export type AnswerModelChoice = {
  approvalId: string;
  /** The approved models' names. More than one when one approval covers several. */
  models: readonly string[];
  maxClassification: Classification;
  bounds: ModelJobBounds;
};

const LEVELS: readonly Classification[] = ['public', 'internal', 'confidential', 'restricted'];
const level = (value: Classification) => LEVELS.indexOf(value);
const covers = (choice: AnswerModelChoice, classification: Classification) =>
  level(classification) >= 0 && level(choice.maxClassification) >= level(classification);

/**
 * The current choices, one for each model or set of models. An approval that was revoked, has expired or
 * rests on a test the model no longer passes is left out. Where the same models are approved twice, as when
 * an approval is renewed early, the one for the most private questions is kept, then the one that lasts longest.
 */
export async function listAnswerModels(
  database: AppDatabase,
  context: TenantContext,
): Promise<readonly AnswerModelChoice[]> {
  const rows = await withTenantTx(database, context, async (tx) => {
    await requireSearchPerson(tx, context);
    return tx
      .select({
        approval: modelWorkloadApprovals,
        qualification: modelOperationQualifications,
        profile: modelProfiles,
      })
      .from(modelWorkloadApprovals)
      .innerJoin(
        modelWorkloadProfiles,
        and(
          eq(modelWorkloadProfiles.organizationId, modelWorkloadApprovals.organizationId),
          eq(modelWorkloadProfiles.approvalId, modelWorkloadApprovals.id),
        ),
      )
      .innerJoin(
        modelOperationQualifications,
        and(
          eq(modelOperationQualifications.organizationId, modelWorkloadProfiles.organizationId),
          eq(modelOperationQualifications.id, modelWorkloadProfiles.qualificationId),
        ),
      )
      .innerJoin(
        modelProfiles,
        and(
          eq(modelProfiles.organizationId, modelOperationQualifications.organizationId),
          eq(modelProfiles.id, modelOperationQualifications.profileId),
        ),
      )
      .where(
        and(
          eq(modelWorkloadApprovals.kind, 'answer'),
          isNull(modelWorkloadApprovals.revokedAt),
          sql`${modelWorkloadApprovals.expiresAt}>now()`,
          eq(modelOperationQualifications.purpose, 'answer'),
          eq(modelOperationQualifications.state, 'passed'),
          eq(modelProfiles.status, 'active'),
        ),
      )
      .orderBy(
        desc(modelWorkloadApprovals.expiresAt),
        asc(modelWorkloadApprovals.id),
        asc(modelProfiles.alias),
      );
  });
  const approvals = new Map<string, AnswerModelChoice & { models: string[]; tests: string[] }>();
  for (const { approval, qualification, profile } of rows) {
    if (
      !approval.purposes.includes('answer') ||
      !qualifiedFor(
        qualification as QualifiedModelOperation,
        profile as Parameters<typeof qualifiedFor>[1],
        'answer',
      )
    )
      continue;
    const choice = approvals.get(approval.id) ?? {
      approvalId: approval.id,
      models: [],
      tests: [],
      maxClassification: approval.maxClassification as Classification,
      bounds: pickBounds(approval),
    };
    choice.models.push(profile.alias);
    choice.tests.push(qualification.id);
    approvals.set(approval.id, choice);
  }
  // Longest-lasting first, so a later one replaces it only by covering more private questions.
  const distinct = new Map<string, AnswerModelChoice>();
  for (const { tests, ...choice } of approvals.values()) {
    const key = [...tests].sort().join(),
      kept = distinct.get(key);
    if (!kept || level(choice.maxClassification) > level(kept.maxClassification))
      distinct.set(key, choice);
  }
  return [...distinct.values()].sort((a, b) => a.models.join().localeCompare(b.models.join()));
}

/**
 * The approval one question uses: the one the person chose, or the only one that covers a question this
 * private. Nobody's choice is guessed, and a choice that does not cover the question is never swapped.
 */
export function chooseAnswerModel(
  choices: readonly AnswerModelChoice[],
  input: { classification: Classification; approvalId?: string | undefined },
): { approvalId: string; bounds: ModelJobBounds } {
  const able = choices.filter((choice) => covers(choice, input.classification));
  if (!able.length) throw new AppError('KNOWLEDGE_NO_MODEL');
  const chosen = input.approvalId
    ? able.find((choice) => choice.approvalId === input.approvalId)
    : able.length === 1
      ? able[0]
      : undefined;
  if (!chosen) throw new AppError('KNOWLEDGE_MODEL_NOT_CHOSEN');
  return { approvalId: chosen.approvalId, bounds: chosen.bounds };
}
