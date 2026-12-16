// A person's own name. Better Auth owns the account (packages/auth), and the name is the same in every
// organization they belong to; this only says what a name may be, and records that it changed here.
import { withTenantTx, type AppDatabase, type TenantContext } from '@ensemus/database';
import { auditAction } from './work';

export const MAX_PERSON_NAME = 100;

/**
 * Characters that show nothing, or turn text round, so one name cannot be made to look like another. The
 * two joiners are part of how Persian and Indian names are spelled, so they stay.
 */
const HIDDEN = /(?![\u200C\u200D])[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Zl}\p{Zp}]/u;

/** The name as it will be kept, or null if it is not one a person can be shown under. */
export function personName(value: string): string | null {
  const name = value.normalize('NFC').replaceAll(/\s+/g, ' ').trim();
  if (name.length > MAX_PERSON_NAME || HIDDEN.test(name) || !/[\p{L}\p{N}]/u.test(name))
    return null;
  return name;
}

/** Says who changed their own name, and never either name: the record outlives both. */
export async function recordOwnNameChange(
  database: AppDatabase,
  context: TenantContext,
): Promise<void> {
  await withTenantTx(database, context, (tx) =>
    auditAction(tx, context, 'profile.name_changed', `membership:${context.membershipId}`),
  );
}
