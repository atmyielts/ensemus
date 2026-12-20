'use client';

// The words a client component was handed (ADR-075). In English nothing is handed over and every component says what
// is written in it, so an English page is sent exactly what it was before.
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import type { Language } from '@/lib/i18n';
import { ENGLISH, type Text, textFrom, type Words } from '@/lib/text';
import type { ClientArea } from '@/lib/words/client';

type Handed = { language: Language; words: Partial<Record<ClientArea, Words>> };

const HandedWords = createContext<Handed | null>(null);

export function WordsProvider({ language, words, children }: Handed & { children: ReactNode }) {
  const around = useContext(HandedWords);
  const value = useMemo(
    () => ({ language, words: { ...around?.words, ...words } }),
    [around, language, words],
  );
  return <HandedWords.Provider value={value}>{children}</HandedWords.Provider>;
}

/**
 * The words of one area, as listed in lib/words/client.ts. A component that nobody handed this area to stays in
 * English whole, dates and counts too, so one form is never half translated.
 */
export function useText(area: ClientArea): Text {
  const handed = useContext(HandedWords);
  return useMemo(() => {
    const words = handed?.words[area];
    return handed && words ? textFrom(handed.language, (key) => words[key]) : ENGLISH;
  }, [handed, area]);
}
