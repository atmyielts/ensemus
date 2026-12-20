'use client';
import { useLayoutEffect, useState } from 'react';
import { MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { THEME_STORAGE_KEY } from '@/lib/workspace-preferences';
const read = () => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
};
export function ThemeToggle({
  toLight = 'Switch to light theme',
  toDark = 'Switch to dark theme',
}: {
  toLight?: string;
  toDark?: string;
}) {
  const [dark, setDark] = useState(false);
  // The script in the root layout applies a saved theme before the first paint. Next.js answers a missing
  // page or a failed one with an empty document that only the browser fills in, and a script added that
  // way never runs, so the saved theme is applied here too. The label then says what the page is.
  useLayoutEffect(() => {
    const { classList } = document.documentElement;
    if (read() === 'dark') classList.add('dark');
    setDark(classList.contains('dark'));
  }, []);
  const label = dark ? toLight : toDark;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="theme-control"
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
        } catch {
          /* The current page still changes if storage is disabled. */
        }
      }}
    >
      {dark ? <SunIcon aria-hidden="true" /> : <MoonIcon aria-hidden="true" />}
    </Button>
  );
}
