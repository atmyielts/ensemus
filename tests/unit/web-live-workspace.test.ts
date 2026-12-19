// The live parts of the workspace, run against a stand-in for the browser: one connection at a time, none
// while nobody is looking, and nothing moved under someone who is in the middle of something.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIRST_RETRY_MS,
  followLive,
  HIDDEN_CLOSE_MS,
  type LiveEnvironment,
} from '../../apps/web/src/lib/live-connection';
import { isInTheMiddle, newsSentence, readWorkspaceState } from '../../apps/web/src/lib/live-news';
import { repoRoot } from '../helpers/stack';

class FakeSource {
  readyState = 1;
  private readonly listeners = new Map<string, ((event: unknown) => void)[]>();
  addEventListener(name: string, listener: (event: unknown) => void) {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }
  send(name: string, data?: string) {
    for (const listener of this.listeners.get(name) ?? []) listener({ data });
  }
  /** What the browser does after an error answer: it gives up. */
  giveUp() {
    this.readyState = 2;
    this.send('error');
  }
  close() {
    this.readyState = 2;
  }
}

function browser(answers: ('yes' | 'not yet' | 'no')[] = []) {
  const sources: FakeSource[] = [];
  let hidden = false;
  let listener: (() => void) | undefined;
  const environment: LiveEnvironment = {
    open: () => {
      const source = new FakeSource();
      sources.push(source);
      return source as unknown as EventSource;
    },
    ask: vi.fn(async () => answers.shift() ?? 'yes'),
    isHidden: () => hidden,
    onVisibility: (next) => {
      listener = next;
      return () => {
        listener = undefined;
      };
    },
  };
  return {
    environment,
    sources,
    live: () => sources.filter((source) => source.readyState !== 2).length,
    look: (away: boolean) => {
      hidden = away;
      listener?.();
    },
    isWatched: () => listener !== undefined,
  };
}

describe('a live connection', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('passes on what it hears, and closes for good when told', () => {
    const b = browser();
    const heard: string[] = [];
    const stop = followLive('/events', { workspace: (data) => heard.push(data) }, b.environment);
    b.sources[0]!.send('workspace', 'one');
    expect(heard).toEqual(['one']);
    stop();
    expect(b.live()).toBe(0);
    expect(b.isWatched()).toBe(false);
  });

  it('lets go while the tab is hidden, and opens one again when it is looked at', async () => {
    const b = browser();
    followLive('/events', {}, b.environment);
    b.look(true);
    await vi.advanceTimersByTimeAsync(HIDDEN_CLOSE_MS - 1);
    expect(b.live()).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(b.live()).toBe(0);
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(b.sources).toHaveLength(1);
    b.look(false);
    expect(b.live()).toBe(1);
  });

  it('does not let go for a glance at another tab', async () => {
    const b = browser();
    followLive('/events', {}, b.environment);
    b.look(true);
    await vi.advanceTimersByTimeAsync(1_000);
    b.look(false);
    await vi.advanceTimersByTimeAsync(HIDDEN_CLOSE_MS * 2);
    expect(b.sources).toHaveLength(1);
    expect(b.live()).toBe(1);
  });

  it('opens nothing in a tab that starts hidden', () => {
    const b = browser();
    b.look(true);
    followLive('/events', {}, b.environment);
    expect(b.sources).toHaveLength(0);
    b.look(false);
    expect(b.live()).toBe(1);
  });

  it('waits longer between attempts, and never holds two', async () => {
    const b = browser(['not yet', 'not yet', 'yes']);
    followLive('/events', {}, b.environment);
    b.sources[0]!.giveUp();
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(b.environment.ask).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(b.environment.ask).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS);
    expect(b.environment.ask).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS * 4);
    expect(b.sources).toHaveLength(2);
    expect(b.live()).toBe(1);
  });

  it('stops for good once told this person may not see it', async () => {
    const b = browser(['no']);
    followLive('/events', {}, b.environment);
    b.sources[0]!.giveUp();
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000);
    b.look(true);
    b.look(false);
    expect(b.environment.ask).toHaveBeenCalledTimes(1);
    expect(b.sources).toHaveLength(1);
  });
});

describe('what is said when the counts move', () => {
  it('speaks only of more to do', () => {
    const before = { unread: 2, waiting: 1 };
    expect(newsSentence(before, { unread: 2, waiting: 2 })).toBe(
      '2 decisions are waiting for you.',
    );
    expect(newsSentence({ unread: 0, waiting: 0 }, { unread: 1, waiting: 1 })).toBe(
      '1 decision is waiting for you. 1 unread item in your inbox.',
    );
    expect(newsSentence(before, { unread: 0, waiting: 0 })).toBe('');
  });

  it('takes nothing from a message that is not exactly one', () => {
    expect(readWorkspaceState('{"unread":1,"waiting":0,"stamp":"a","title":"x"}')).toEqual({
      unread: 1,
      waiting: 0,
      stamp: 'a',
    });
    for (const bad of ['', 'null', '[]', '{"unread":-1,"waiting":0,"stamp":"a"}', '{"unread":1}'])
      expect(readWorkspaceState(bad)).toBeNull();
  });
});

describe('not disturbing someone', () => {
  const field = (selector: string, type = 'text') => ({
    type,
    matches: (query: string) => query.split(',').some((part) => part.trim() === selector),
  });
  const page = (over: { focused?: unknown; open?: boolean; written?: boolean } = {}) =>
    ({
      activeElement: over.focused ?? null,
      querySelector: () => (over.open ? {} : null),
      querySelectorAll: () =>
        over.written
          ? [{ value: 'half a thought', defaultValue: '' }]
          : [{ value: '', defaultValue: '' }],
    }) as unknown as Document;

  it('waits for a field, an open form or words not yet sent', () => {
    for (const busy of [
      { focused: field('textarea') },
      { focused: field('select') },
      { focused: field('input') },
      { focused: field('input', 'checkbox') },
      { open: true },
      { written: true },
    ])
      expect(isInTheMiddle(page(busy))).toBe(true);
  });
  it('does not wait for a button someone has just pressed, or for nothing', () => {
    expect(isInTheMiddle(page())).toBe(false);
    expect(isInTheMiddle(page({ focused: field('button') }))).toBe(false);
    expect(isInTheMiddle(page({ focused: field('input', 'submit') }))).toBe(false);
  });
});

describe('where the live pieces are', () => {
  const source = (path: string) => readFileSync(join(repoRoot, 'apps/web/src', path), 'utf8');
  it('opens a connection from one place only', () => {
    expect(source('lib/live-connection.ts').match(/new EventSource/g)).toHaveLength(1);
    for (const path of ['components/live-status.tsx', 'components/live-workspace.tsx'])
      expect(source(path)).not.toContain('new EventSource');
    // The work page holds the tab's connection, so the workspace one steps aside.
    expect(source('components/live-status.tsx')).toContain('useOnlyConnection();');
  });
  it('checks membership and the restore gate on every poll of the workspace', () => {
    const route = source('app/api/v1/organizations/[organizationId]/events/route.ts');
    const poll = /async function currentState\(\) \{([\s\S]*?)\n {4}\}/.exec(route)?.[1] ?? '';
    const order = ['resolveTenantContext(', 'assertServing(fresh)', 'getWorkspaceFollowState('].map(
      (part) => poll.indexOf(part),
    );
    expect(order.every((at) => at > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});
