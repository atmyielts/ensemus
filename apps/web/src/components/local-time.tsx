'use client';

// A moment, shown in the reader's own time zone. The server cannot know that zone, so it renders the UTC
// wording, which is also what a page without JavaScript keeps; the browser then swaps in local time
// without a hydration mismatch. The exact UTC moment stays in the title and the datetime attribute.
import { useSyncExternalStore } from 'react';
import type { Language } from '@/lib/i18n';
import { localText, utcText } from '@/lib/moment-words';

export { utcText };

const subscribe = () => () => {};

export function LocalTime({ iso, language = 'en' }: { iso: string; language?: Language }) {
  const utc = utcText(new Date(iso), language);
  const text = useSyncExternalStore(
    subscribe,
    () => localText(iso, language),
    () => utc,
  );
  return (
    <time dateTime={iso} title={utc}>
      {text}
    </time>
  );
}
