// Who holds an account's mailbox, decided by the auth role alone (RC2 security review, 1 and 2). Only
// @ensemus/auth reaches this, through @ensemus/database/auth, after it has checked a link from that mailbox.
//
// An address nobody has proven may have been typed by a stranger, who then holds a password, a session, a
// second factor and perhaps a company sign-in for it. So the first proof of the mailbox takes all of those
// away in the transaction that trusts the address, and leaves only what the mailbox's holder just chose.
//
// One account is left alone: one already in a company, with a second factor or a company sign-in. Those
// guard the company's data from somebody who has only the mailbox, as they do for a password reset. Its
// owner signs in with them, and then confirms the address.
import { and, eq, ne, sql } from 'drizzle-orm';
import type { EnsemusDrizzle } from './connection';
import { accounts, sessions, users, verifications } from './schema';
import { sessionAssurances, twoFactors } from './schema-product';
import type { Tx } from './tenant';

const CREDENTIAL = 'credential';

export type Mailbox = {
  email: string;
  emailVerified: boolean;
  /**
   * Whether holding the mailbox is enough to take this account over with a new password. Not for someone
   * who only signs in through a provider, or whose company relies on more than a password.
   */
  claimable: boolean;
};

async function claimable(tx: Tx | EnsemusDrizzle, userId: string): Promise<boolean> {
  const methods = await tx
    .select({ providerId: accounts.providerId })
    .from(accounts)
    .where(eq(accounts.userId, userId));
  if (!methods.some((method) => method.providerId === CREDENTIAL)) return false;
  const factors = await tx
    .select({ id: twoFactors.id })
    .from(twoFactors)
    .where(and(eq(twoFactors.userId, userId), eq(twoFactors.verified, true)));
  if (methods.length === 1 && factors.length === 0) return true;
  // 0840: one yes or no. This role still reads no membership.
  const { rows } = await tx.execute<{ joined: boolean }>(
    sql`select identity.account_is_in_company(${userId}::uuid) as joined`,
  );
  return rows[0]?.joined === false;
}

export async function readMailbox(db: EnsemusDrizzle, userId: string): Promise<Mailbox | null> {
  const [user] = await db
    .select({ email: users.email, emailVerified: users.emailVerified })
    .from(users)
    .where(eq(users.id, userId));
  return user ? { ...user, claimable: await claimable(db, userId) } : null;
}

/** Outstanding password reset links. Better Auth keeps the person's ID as such a row's whole value. */
const deleteResetTokens = (tx: Tx, userId: string) =>
  tx.delete(verifications).where(eq(verifications.value, userId));

/**
 * Trusts an address for the person who holds its mailbox, and nobody else. Every session, sign-in method
 * and second factor the account had goes, whoever set it up. `passwordHash` is the password they chose
 * through a confirmation link, or null straight after a password reset, which has already replaced it.
 * False when there is nothing to claim: the address is trusted already or has changed, or the account is
 * not `claimable`.
 */
export async function claimMailbox(
  db: EnsemusDrizzle,
  input: { userId: string; email: string; passwordHash: string | null },
  now = new Date(),
): Promise<boolean> {
  return db.transaction(async (tx) => {
    // The lock makes two people following the same link take turns, and the second finds it settled.
    const [user] = await tx
      .select({ email: users.email, emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.id, input.userId))
      .for('update');
    if (!user || user.emailVerified || user.email.toLowerCase() !== input.email.toLowerCase())
      return false;
    if (!(await claimable(tx, input.userId))) return false;

    await tx.delete(sessions).where(eq(sessions.userId, input.userId));
    await tx.delete(sessionAssurances).where(eq(sessionAssurances.userId, input.userId));
    await tx
      .delete(accounts)
      .where(and(eq(accounts.userId, input.userId), ne(accounts.providerId, CREDENTIAL)));
    if (input.passwordHash !== null)
      await tx
        .update(accounts)
        .set({ password: input.passwordHash, updatedAt: now })
        .where(and(eq(accounts.userId, input.userId), eq(accounts.providerId, CREDENTIAL)));
    await tx.delete(twoFactors).where(eq(twoFactors.userId, input.userId));
    await deleteResetTokens(tx, input.userId);
    await tx
      .update(users)
      .set({ emailVerified: true, twoFactorEnabled: false, updatedAt: now })
      .where(eq(users.id, input.userId));
    return true;
  });
}

/**
 * Moves an account to an address whose mailbox its signed-in owner has just proven. Every other session
 * ends, and a reset link already sent to the old address stops working. `unavailable` when the account has
 * moved on since the link was sent, the session has gone, or someone else now has the address.
 */
export async function finishEmailChange(
  db: EnsemusDrizzle,
  input: { userId: string; sessionId: string; from: string; to: string },
  now = new Date(),
): Promise<'changed' | 'unavailable'> {
  try {
    return await db.transaction(async (tx) => {
      const [user] = await tx
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, input.userId))
        .for('update');
      if (!user || user.email.toLowerCase() !== input.from.toLowerCase()) return 'unavailable';
      const [current] = await tx
        .select({ id: sessions.id, expiresAt: sessions.expiresAt })
        .from(sessions)
        .where(and(eq(sessions.id, input.sessionId), eq(sessions.userId, input.userId)))
        .for('update');
      if (!current || current.expiresAt <= now) return 'unavailable';
      await tx
        .update(users)
        .set({ email: input.to.toLowerCase(), emailVerified: true, updatedAt: now })
        .where(eq(users.id, input.userId));
      await tx
        .delete(sessions)
        .where(and(eq(sessions.userId, input.userId), ne(sessions.id, input.sessionId)));
      await deleteResetTokens(tx, input.userId);
      return 'changed';
    });
  } catch (error) {
    if (isDuplicate(error)) return 'unavailable';
    throw error;
  }
}

/** A unique violation, wherever the ORM put the driver's error. */
function isDuplicate(error: unknown): boolean {
  for (let link = error, depth = 0; link && typeof link === 'object' && depth < 5; depth++) {
    if ((link as { code?: unknown }).code === '23505') return true;
    link = (link as { cause?: unknown }).cause;
  }
  return false;
}
