import type { ReactNode } from 'react';
import { ClientWords } from '@/components/client-words';
import { getText } from '@/server/language';

/** Adds nothing to the page. A failed page takes its own words down with it, so error.tsx gets them from here. */
export default async function RunLayout({ children }: { children: ReactNode }) {
  return (
    <ClientWords t={await getText()} areas={['run-error']}>
      {children}
    </ClientWords>
  );
}
