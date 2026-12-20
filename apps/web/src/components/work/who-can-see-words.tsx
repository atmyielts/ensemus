'use client';

// Who can see something, worded as the new work form words it. It asks for that form's words, so they are written
// and handed over once.
import { useText } from '@/components/words';

export function WhoCanSeeWords({ label, who }: { label: string; who: string }) {
  const t = useText('new-work');
  return (
    <>
      <strong>{t(label)}</strong>
      <small>{t(who)}</small>
    </>
  );
}
