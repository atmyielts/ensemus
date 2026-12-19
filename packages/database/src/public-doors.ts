// What stands behind every way in that needs no sign-in (ADR-071): a client portal link, an API key, a rule's
// address and a shared inbox's address. Once the secret has named the company, the company's standing decides,
// as it does for a signed-in person: a suspended or leaving company serves nobody, and a read-only one only
// reads. The caller answers as it would for a secret that does not exist, so nothing is given away.
import { eq } from 'drizzle-orm';
import { organizations } from './schema';
import type { Tx } from './tenant';

export type DoorUse = 'read' | 'write';

/** Whether a company with this lifecycle serves this use to someone who has not signed in. */
export const lifecycleServes = (lifecycle: string | undefined, use: DoorUse): boolean =>
  lifecycle === 'active' || (lifecycle === 'read_only' && use === 'read');

/** Read in the caller's transaction, which must already be bound to this company. */
export async function doorServes(tx: Tx, organizationId: string, use: DoorUse): Promise<boolean> {
  const [row] = await tx
    .select({ lifecycle: organizations.lifecycle })
    .from(organizations)
    .where(eq(organizations.id, organizationId));
  return lifecycleServes(row?.lifecycle, use);
}
