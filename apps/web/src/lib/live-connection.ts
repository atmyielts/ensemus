// One live connection, kept open only while somebody could be looking. The browser reconnects by itself when
// a connection drops, but it gives up for good on any error answer, and an error answer is what the proxy
// gives while web restarts. So this tries again itself, asking first whether there is still something to
// follow: an answer that this person may not see it ends the attempts.

export const FIRST_RETRY_MS = 2_000;
export const LONGEST_RETRY_MS = 30_000;
/** Long enough that switching tabs and back costs nothing, short enough that forgotten tabs do not add up. */
export const HIDDEN_CLOSE_MS = 20_000;

/** The browser's side, named so that a test can stand in for it. */
export type LiveEnvironment = {
  open: (url: string) => EventSource;
  ask: (url: string, signal: AbortSignal) => Promise<'yes' | 'not yet' | 'no'>;
  isHidden: () => boolean;
  onVisibility: (listener: () => void) => () => void;
};

const CLOSED = 2;

export const browserEnvironment: LiveEnvironment = {
  open: (url) => new EventSource(url),
  async ask(url, signal) {
    try {
      const answer = await fetch(url, { signal });
      await answer.body?.cancel();
      return answer.ok ? 'yes' : answer.status >= 500 ? 'not yet' : 'no';
    } catch {
      return 'not yet';
    }
  },
  isHidden: () => document.visibilityState === 'hidden',
  onVisibility(listener) {
    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
  },
};

/**
 * Follows `url` until the function it returns is called. A tab hidden for a while lets its connection go,
 * and opens one again when it is looked at. Every stream here starts by saying where things stand, so
 * coming back is also catching up.
 */
export function followLive(
  url: string,
  events: Record<string, (data: string) => void>,
  environment: LiveEnvironment = browserEnvironment,
): () => void {
  let source: EventSource | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let rest: ReturnType<typeof setTimeout> | undefined;
  let wait = FIRST_RETRY_MS;
  let over = false;
  let resting = false;
  const stop = new AbortController();

  function tryAgainLater() {
    retry = setTimeout(async () => {
      const answer = await environment.ask(url, stop.signal);
      if (stop.signal.aborted || resting) return;
      if (answer === 'no') over = true;
      else if (answer === 'yes') connect();
      else tryAgainLater();
    }, wait);
    wait = Math.min(wait * 2, LONGEST_RETRY_MS);
  }

  function connect() {
    const opened = environment.open(url);
    source = opened;
    opened.addEventListener('open', () => {
      wait = FIRST_RETRY_MS;
    });
    for (const [name, handle] of Object.entries(events))
      opened.addEventListener(name, (event) => handle((event as MessageEvent<string>).data));
    opened.addEventListener('error', () => {
      if (source === opened && opened.readyState === CLOSED) tryAgainLater();
    });
  }

  function disconnect() {
    clearTimeout(retry);
    source?.close();
    source = undefined;
  }

  const stopWatching = environment.onVisibility(() => {
    clearTimeout(rest);
    if (over) return;
    if (environment.isHidden()) {
      rest = setTimeout(() => {
        resting = true;
        disconnect();
      }, HIDDEN_CLOSE_MS);
    } else if (resting) {
      resting = false;
      wait = FIRST_RETRY_MS;
      connect();
    }
  });

  // A tab opened in the background waits until it is first looked at.
  if (environment.isHidden()) resting = true;
  else connect();
  return () => {
    stop.abort();
    stopWatching();
    clearTimeout(rest);
    disconnect();
  };
}
