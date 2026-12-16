'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { followLive } from '@/lib/live-connection';
import { useOnlyConnection } from './live-workspace';

/**
 * Refreshes the page when this Work Unit changes, whether that moves its version or only its files, reviews
 * and comments, which can decide what the page offers without moving the version. It holds the tab's one
 * connection while it is here (see lib/live-connection for how that is kept). If this never runs, the page
 * is still correct when reloaded.
 */
export function LiveStatus({
  url,
  version,
  evidence,
}: {
  url: string;
  version: number;
  evidence: string;
}) {
  const router = useRouter();
  const latest = useRef(version);
  latest.current = version;
  const latestEvidence = useRef(evidence);
  latestEvidence.current = evidence;
  useOnlyConnection();

  useEffect(
    () =>
      followLive(url, {
        status(data) {
          const next = Number(data);
          if (next > latest.current) {
            latest.current = next;
            router.refresh();
          }
        },
        evidence(data) {
          if (data !== latestEvidence.current) {
            latestEvidence.current = data;
            router.refresh();
          }
        },
      }),
    [url, router],
  );

  return null;
}
