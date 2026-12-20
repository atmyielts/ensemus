export type BusinessProposalFormState = {
  code?: string;
  /** The same refusal in the person's language, when that is not English (ADR-075). */
  message?: string;
  values?: Record<string, string>;
  revision?: number;
};
