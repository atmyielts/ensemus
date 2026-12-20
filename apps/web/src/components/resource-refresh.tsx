'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isInTheMiddle } from '@/lib/live-news';
import { useText } from './words';

/** Follow a durable background result by repeating the authorized server read, never its mutation.
 * A bounded watch avoids endlessly polling a stopped worker. The page always retains a native link. */
export function ResourceRefresh({
  active,
  announce = true,
}: {
  active: boolean;
  announce?: boolean;
}) {
  // The button's words are around every page, so nobody who draws this has to hand it any.
  const t = useText('button');
  const router = useRouter(),
    [watching, setWatching] = useState(false);
  useEffect(() => {
    if (!active) return;
    let count = 0;
    setWatching(true);
    const timer = setInterval(() => {
      // Nobody is looking, or somebody is writing: the next turn comes soon enough.
      if (document.visibilityState !== 'visible' || isInTheMiddle(document)) return;
      router.refresh();
      if (++count >= 60) {
        clearInterval(timer);
        setWatching(false);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [active, router]);
  if (!active || !announce) return null;
  return (
    <p className="muted" role="status">
      {watching
        ? t('Checking for progress automatically.')
        : t('Use the progress link to check the latest state.')}
    </p>
  );
}
