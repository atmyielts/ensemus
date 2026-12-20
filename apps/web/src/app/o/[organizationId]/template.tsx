import type { ReactNode } from 'react';
import { PageLanguage } from '@/components/page-language';
import { getLanguage } from '@/server/language';

// A template remounts on every navigation, so each page settles in as it arrives. The movement itself is
// opted in under prefers-reduced-motion: no-preference in globals.css; otherwise the page is simply there.
export default async function OrganizationPageTemplate({ children }: { children: ReactNode }) {
  if ((await getLanguage()) !== 'en') return <PageLanguage>{children}</PageLanguage>;
  return <div className="page-enter">{children}</div>;
}
