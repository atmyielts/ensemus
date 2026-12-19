import type { ReactNode } from 'react';
import { ClientWords } from '@/components/client-words';
import { RevealOpenedPanels } from '@/components/reveal-opened-panels';
import { TooltipProvider } from '@/components/ui/tooltip';
import { THEME_STORAGE_KEY } from '@/lib/workspace-preferences';
import { getText } from '@/server/language';
import { fontVariables } from './font-families';
import './globals.css';
export const metadata = { title: 'Ensemus' };
export const dynamic = 'force-dynamic';
// Apply the display preference before painting. The key is a source constant and no stored
// value is interpolated into the script.
const initializeTheme = `try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==='dark')document.documentElement.classList.add('dark')}catch{}`;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const t = await getText();
  return (
    <html lang={t.language} suppressHydrationWarning className={fontVariables}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body>
        <TooltipProvider>
          <ClientWords t={t} areas={['button']}>
            {children}
          </ClientWords>
        </TooltipProvider>
        <RevealOpenedPanels />
      </body>
    </html>
  );
}
