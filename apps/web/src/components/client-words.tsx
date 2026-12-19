import type { ReactNode } from 'react';
import type { Text } from '@/lib/text';
import { clientWords } from '@/lib/words';
import type { ClientArea } from '@/lib/words/client';
import { WordsProvider } from './words';

/** Hands the client components inside it the words of the areas named, in the chosen language and no other. */
export function ClientWords({
  t,
  areas,
  children,
}: {
  t: Text;
  areas: readonly ClientArea[];
  children: ReactNode;
}) {
  if (t.language === 'en') return children;
  return (
    <WordsProvider language={t.language} words={clientWords(t.language, areas)}>
      {children}
    </WordsProvider>
  );
}
