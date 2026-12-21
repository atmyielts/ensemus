'use client';

import { useEffect, useRef } from 'react';

/**
 * Shows the newest words of a conversation when it opens, and again when something was added, unless the person
 * has scrolled up to read what came before.
 */
export function KeepLatest({ stamp }: { stamp: string }) {
  const end = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  useEffect(() => {
    const isNear = (end.current?.getBoundingClientRect().top ?? 0) < window.innerHeight * 1.5;
    if (!opened.current || isNear) end.current?.scrollIntoView({ block: 'end' });
    opened.current = true;
  }, [stamp]);
  return <div ref={end} aria-hidden="true" />;
}
