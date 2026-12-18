import 'server-only';
import { headers } from 'next/headers';
import { getRuntime } from './runtime';

/**
 * Whether someone is signed in, for public pages that show different content to each. Unlike
 * requireActor it never redirects: a missing or unreadable session is just "signed out".
 */
export async function hasInteractiveSession(): Promise<boolean> {
  const session = await getRuntime()
    .readInteractiveSession(await headers())
    .catch(() => null);
  return Boolean(session);
}
