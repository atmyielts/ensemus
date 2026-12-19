import { phrase } from './text';

/** What a person can do about a knowledge question or check that a model did not take, or null for no more. */
export const knowledgeRefusalWords = (code: string | null | undefined): string | null =>
  code === 'MODEL_NOT_ON_PLAN'
    ? phrase('This model isn’t available on your plan yet. Add your own model to use it.')
    : code === 'BUDGET_EXHAUSTED'
      ? phrase('The budget for this has been used up.')
      : null;

/** The same for a question, where a missing approval is something an owner or admin can put right. */
export const answerRefusalWords = (code: string | null | undefined): string | null =>
  code === 'NO_APPROVED_MODEL'
    ? phrase(
        'No approved AI model could take this question with the passages it needs, so no answer was written. Ask an owner or admin to check the approval for answers in the AI model settings, then ask again.',
      )
    : knowledgeRefusalWords(code);

/** Where search by meaning stands for a document people can already search by words. */
export const meaningSearchWords = (
  state: string | null | undefined,
  reason: string | null | undefined,
): string =>
  state === 'denied'
    ? reason === 'NO_APPROVED_MODEL'
      ? phrase(
          'Search by meaning is off for this document, because no AI model is approved to prepare it. An owner or admin can approve one in the AI model settings. Word search still works.',
        )
      : phrase(
          'Search by meaning is turned off for documents at this level of privacy; word search still works.',
        )
    : state === 'failed'
      ? phrase('Search by meaning could not be set up; word search still works.')
      : state === 'pending' || state === 'embedding'
        ? phrase('Search by meaning is still being set up.')
        : '';
