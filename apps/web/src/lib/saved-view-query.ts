// Saved filters and the bulk page carry the work list's own query (ADR-045). Both are built here from the
// same address the list reads, so a saved filter opens exactly the list it was saved from.
import { workListHref, type WorkListAddress } from './work-list-address';

/**
 * The list's query alone: no place in a list, no calendar month (a saved calendar opens on the month it is
 * opened in), and nothing a default already says.
 */
export function savedQueryOf(address: WorkListAddress): string {
  const { month: _month, ...kept } = address;
  const href = workListHref('', kept);
  const mark = href.indexOf('?');
  const query = mark === -1 ? '' : href.slice(mark + 1);
  // The whole list, in its usual order, is what a filter that says nothing opens.
  return query === 'view=list' ? '' : query;
}

/** Where a saved filter opens. Its query is read again there, as any address is. */
export function savedViewHref(base: string, query: string): string {
  return `${base}/work?${query || 'view=list'}`;
}

/** The same filtered list, to change several of its items at once. Only the list's filters and order go. */
export function bulkWorkHref(
  base: string,
  address: WorkListAddress,
  extra: Record<string, string> = {},
): string {
  const query = new URLSearchParams(savedQueryOf({ ...address, view: 'list' }));
  for (const [name, value] of Object.entries(extra)) query.set(name, value);
  const text = query.toString();
  return text ? `${base}/work/bulk?${text}` : `${base}/work/bulk`;
}

export type BulkOutcome = { changed: number; refused: number; firstCode?: string };

/** What the last bulk change came to, from the address it returned to. Anything else there is ignored. */
export function readBulkOutcome(
  raw: Record<string, string | string[] | undefined>,
): BulkOutcome | undefined {
  const count = (name: string) => {
    const value = raw[name];
    return typeof value === 'string' && /^\d{1,2}$/.test(value) ? Number(value) : undefined;
  };
  const changed = count('changed');
  const refused = count('refused');
  if (changed === undefined || refused === undefined) return undefined;
  const code = raw.code;
  return {
    changed,
    refused,
    ...(typeof code === 'string' && /^[A-Z_]{1,64}$/.test(code) ? { firstCode: code } : {}),
  };
}
