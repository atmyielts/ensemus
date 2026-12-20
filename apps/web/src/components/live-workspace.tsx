'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Button } from '@/components/ui/button';
import { useText } from '@/components/words';
import { followLive } from '@/lib/live-connection';
import {
  isInTheMiddle,
  newsSentence,
  readWorkspaceState,
  type LiveWorkspaceState,
} from '@/lib/live-news';

type Live = {
  state: LiveWorkspaceState;
  /** A page with a stream of its own takes the tab's one connection while it is open. */
  claim: () => () => void;
};
const LiveWorkspaceContext = createContext<Live | null>(null);

/** While a page holds the connection, the counts around it are brought up to date this often instead. */
const CATCH_UP_MS = 60_000;
const CONNECT_AFTER_MS = 1_000;

/**
 * Keeps the counts in the navigation true, with one connection for the whole tab. Only the numbers change by
 * themselves, so nothing moves under someone who is reading or typing. A page that wants to follow along
 * says so with <RefreshOnNews>. If this never runs, every page is still correct when it is loaded.
 */
export function LiveWorkspace({
  url,
  initial,
  children,
}: {
  url: string;
  initial: LiveWorkspaceState;
  children: ReactNode;
}) {
  const t = useText('shell');
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [seen, setSeen] = useState(initial.stamp);
  const [claims, setClaims] = useState(0);
  const [said, setSaid] = useState('');
  const latest = useRef(state);
  latest.current = state;

  // The server rendered the layout again, so what it says now is the newer answer.
  if (initial.stamp !== seen) {
    setSeen(initial.stamp);
    setState(initial);
  }

  const claim = useCallback(() => {
    setClaims((count) => count + 1);
    return () => setClaims((count) => count - 1);
  }, []);
  const isClaimed = claims > 0;

  useEffect(() => {
    if (isClaimed) {
      const timer = setInterval(() => {
        if (document.visibilityState === 'visible' && !isInTheMiddle(document)) router.refresh();
      }, CATCH_UP_MS);
      return () => clearInterval(timer);
    }
    let unfollow: (() => void) | undefined;
    // The page has only just been rendered, so nothing is missed by waiting. It gives a page with a stream
    // of its own time to say so, and there are never two.
    const start = setTimeout(() => {
      unfollow = followLive(url, {
        workspace(data) {
          const next = readWorkspaceState(data);
          if (!next || next.stamp === latest.current.stamp) return;
          const sentence = newsSentence(latest.current, next, t);
          if (sentence) setSaid(sentence);
          latest.current = next;
          setState(next);
        },
      });
    }, CONNECT_AFTER_MS);
    return () => {
      clearTimeout(start);
      unfollow?.();
    };
  }, [url, isClaimed, router, t]);

  const live = useMemo(() => ({ state, claim }), [state, claim]);
  return (
    <LiveWorkspaceContext.Provider value={live}>
      {children}
      <span className="visually-hidden" role="status" data-live-news="">
        {said}
      </span>
    </LiveWorkspaceContext.Provider>
  );
}

/** Holds the tab's one connection for as long as a page follows something more closely. */
export function useOnlyConnection() {
  const claim = useContext(LiveWorkspaceContext)?.claim;
  useEffect(() => claim?.(), [claim]);
}

/** The live count for a place in the navigation, or the one the server sent when nothing is live. */
export function useLiveCount(icon: string, rendered: number | undefined) {
  const state = useContext(LiveWorkspaceContext)?.state;
  if (!state) return rendered;
  return icon === 'approvals' ? state.waiting : icon === 'inbox' ? state.unread : rendered;
}

/**
 * Brings this page up to date when something of this person's moves. Someone typing, or with a form open,
 * is told instead, and the page changes when they ask or when they have finished.
 */
export function RefreshOnNews() {
  const t = useText('shell');
  const router = useRouter();
  const stamp = useContext(LiveWorkspaceContext)?.state.stamp;
  const shown = useRef(stamp);
  const [held, setHeld] = useState(false);

  const show = useCallback(() => {
    setHeld(false);
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (stamp === shown.current) return;
    shown.current = stamp;
    if (isInTheMiddle(document)) setHeld(true);
    else show();
  }, [stamp, show]);

  useEffect(() => {
    if (!held) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // After the focus has settled, because moving from one field to the next is not being finished.
    const check = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!isInTheMiddle(document)) show();
      }, 500);
    };
    document.addEventListener('focusout', check);
    document.addEventListener('toggle', check, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('focusout', check);
      document.removeEventListener('toggle', check, true);
    };
  }, [held, show]);

  // The region is always here, so a screen reader is listening before there is anything to say.
  return (
    <div role="status">
      {held && (
        <p className="notice">
          {t('There is something new here. It waits until you have finished.')}{' '}
          <Button type="button" variant="outline" size="sm" onClick={show}>
            {t('Show it now')}
          </Button>
        </p>
      )}
    </div>
  );
}
