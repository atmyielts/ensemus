import type { ReactNode } from 'react';
import { RevealOpenedPanels } from '@/components/reveal-opened-panels';
import { TooltipProvider } from '@/components/ui/tooltip';
import { THEME_STORAGE_KEY } from '@/lib/workspace-preferences';
import { getLanguage } from '@/server/language';
import { fontVariables } from './font-families';
import './globals.css';
export const metadata = { title: 'Ensemus' };
export const dynamic = 'force-dynamic';
// Apply the display preference before painting. The key is a source constant and no stored
// value is interpolated into the script.
const initializeTheme = `try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==='dark')document.documentElement.classList.add('dark')}catch{}`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={await getLanguage()} suppressHydrationWarning className={fontVariables}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <RevealOpenedPanels />
      </body>
    </html>
  );
}
