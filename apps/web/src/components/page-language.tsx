'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { isTranslatedRoute } from '@/lib/translated-routes';

/** Around a page when the person chose another language: a page not translated yet is marked as English. */
export function PageLanguage({ children }: { children: ReactNode }) {
  return (
    <div className="page-enter" lang={isTranslatedRoute(usePathname()) ? undefined : 'en'}>
      {children}
    </div>
  );
}
