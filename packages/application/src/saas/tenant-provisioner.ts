// The database side of opening a customer's workspace from the operator's command line (ADR-032 D3, 0831).
// The operator's own connection asks for a grant. The application's connection spends it in the transaction
// that creates the workspace. Neither can do the other's half.
import { createHash } from 'node:crypto';
import type { Tx } from '@ensemus/database';
import { sql } from 'drizzle-orm';
import { AppError, pgCode } from '../errors';
import type { TenantProvisioningPort } from './standing';

const UNIQUE_VIOLATION = '23505';
const REFUSED = '42501';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

type Runs = { execute: Tx['execute'] };

/** `operator` is the operator role's connection, which can reach nothing here but the one function. */
export function createTenantProvisioner(operator: Runs): TenantProvisioningPort {
  return {
    async prepare(input) {
      try {
        const { rows } = await operator.execute<{
          owner_user_id: string;
          organization_id: string;
          owner_membership_id: string;
          capability: string;
        }>(sql`select owner_user_id, organization_id, owner_membership_id, capability
          from operations.prepare_tenant(${input.ownerEmail}, ${input.operatorRef},
            ${digest(input.requestKey)}, ${input.requestHash})`);
        const row = rows[0];
        return row
          ? {
              ownerUserId: row.owner_user_id,
              organizationId: row.organization_id,
              ownerMembershipId: row.owner_membership_id,
              capability: row.capability,
            }
          : null;
      } catch (error) {
        // This request already opened a workspace, or was changed. Its invitation is never issued again.
        if (pgCode(error) === UNIQUE_VIOLATION) throw new AppError('VERSION_CONFLICT');
        throw error;
      }
    },
    async issueOwnerInvitationInTx(tx, input) {
      try {
        await tx.execute(sql`select operations.issue_owner_invitation(${input.organizationId}::uuid,
          ${input.ownerMembershipId}::uuid, ${input.ownerUserId}::uuid, ${input.capability},
          ${digest(input.requestKey)}, ${input.requestHash}, ${input.invitationId}::uuid,
          ${input.invitationTokenHash})`);
      } catch (error) {
        if (pgCode(error) === REFUSED) throw new AppError('VERSION_CONFLICT');
        throw error;
      }
    },
  };
}
