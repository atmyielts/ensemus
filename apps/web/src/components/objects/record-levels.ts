import { useText } from '@/components/words';
import { phrases } from '@/lib/text';
import type { DescribedChoice } from '../knowledge-view';

/** What each level means for a custom record. It matches who may read one (canReadRecord). */
const MEANING: Record<string, { label: string; description: string }> = phrases({
  public: {
    label: 'Public',
    description: 'Everyone in the company, and fine to share outside it.',
  },
  internal: { label: 'Internal', description: 'Everyone in the company.' },
  confidential: {
    label: 'Confidential',
    description: 'The person who owns the record and the company’s administrators.',
  },
  restricted: { label: 'Restricted', description: 'Only the person who owns the record.' },
});

/** The levels in the words of the forms about custom records. */
export function useRecordLevels() {
  const t = useText('records');
  /** A level's plain name, such as "Confidential". */
  const name = (value: string) => t(MEANING[value]?.label ?? value);
  return {
    name,
    /** The levels a record may take, from the most open to the most private. */
    choices: (levels: readonly string[]): DescribedChoice[] =>
      levels.map((value) => ({
        value,
        label: name(value),
        description: t(MEANING[value]?.description ?? ''),
      })),
  };
}
