/** What a person can do about a knowledge question or check that a model did not take, or null for no more. */
export const knowledgeRefusalWords = (code: string | null | undefined): string | null =>
  code === 'MODEL_NOT_ON_PLAN'
    ? 'This model isn’t available on your plan yet. Add your own model to use it.'
    : code === 'BUDGET_EXHAUSTED'
      ? 'The budget for this has been used up.'
      : null;
