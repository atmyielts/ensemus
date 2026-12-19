// The company's name, which everyone in it sees and which is asked for again before it can be erased.
import { organizationNameSchema } from '@ensemus/contracts';
import { organizations, type AppDatabase, type TenantContext } from '@ensemus/database';
import { can } from '@ensemus/domain/policy';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { parseInput, recordChange } from './client-pages';
import { AppError } from './errors';
import { assertInteractivePrivilege, withPrivilegeTx } from './product/privileged';

const renameInput = z.strictObject({
  name: organizationNameSchema,
  expectedName: z.string().max(500),
});

/**
 * Renames the company, by one of its owners, under the rules it was named by. The database lets nobody else
 * change it (0404). `expectedName` is the name the form showed, so two owners do not overwrite each other.
 */
export async function renameOrganization(
  database: AppDatabase,
  context: TenantContext,
  raw: { name: string; expectedName: string },
): Promise<void> {
  if (context.actorType !== 'user' || !can(context.role, 'organization.manage'))
    throw new AppError('FORBIDDEN');
  const input = parseInput(renameInput, raw);
  await withPrivilegeTx(database, context, async (tx) => {
    await assertInteractivePrivilege(tx, context, 'organization.manage');
    const mine = eq(organizations.id, context.organizationId);
    const [organization] = await tx
      .select({ name: organizations.name })
      .from(organizations)
      .where(mine)
      .for('no key update');
    if (!organization) throw new AppError('NOT_FOUND');
    if (organization.name === input.name) return;
    if (organization.name !== input.expectedName) throw new AppError('VERSION_CONFLICT');
    await tx.update(organizations).set({ name: input.name }).where(mine);
    await recordChange(
      tx,
      context,
      'organization.renamed',
      `organization:${context.organizationId}`,
    );
  });
}
