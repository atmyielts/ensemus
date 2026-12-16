// Trusted operator command. node dist/ops.js tenant <provision|suspend|resume> --file <JSON>
//   [--invitation-file <private file>]
// `provision` opens a customer's workspace for one person who already has an account, and invites them to
// own it. It needs two roles at once: DATABASE_URL_OPERATOR asks, DATABASE_URL_APP creates, and neither can
// do both (migration 0831). Where platform mail is on, the invitation is emailed to that person and
// --invitation-file is refused, so the link has one copy. Where it is off, it goes only to that new file,
// for the operator to pass on by a private route.
import {
  closeSync,
  fsyncSync,
  openSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { parseArgs } from 'node:util';
import { AppError } from '@ensemus/application';
import {
  provisionTenant,
  setTenantStandingInTx,
  tenantCommandInputSchemas,
  type TenantProvisioningPort,
} from '@ensemus/application/saas/standing';
import type { AgentHaltPort } from '@ensemus/application/saas/ports';
import { queueInvitationMail, type InvitationMail } from '@ensemus/application/platform-mail';
import { createTenantProvisioner } from '@ensemus/application/saas/tenant-provisioner';
import { createStandingAgentHaltPort } from '@ensemus/application/saas/standing-agent-port';
import { loadWebConfig, readSecret } from '@ensemus/config';
import { openAppDatabase, withTenantTx } from '@ensemus/database';
import { openOperatorDatabase } from '@ensemus/database/operator';
import { createServiceContext } from '@ensemus/database/service';
import { sealSecret } from '@ensemus/secrets/seal';
import { createLogger, errorCode } from '@ensemus/telemetry';

const log = createLogger('tenant-command');

/** The same public settings and sealing key as the web tier, so the mail worker can open what is queued. */
function loadInvitationMail(): InvitationMail | null {
  const config = loadWebConfig();
  if (!config.mailEnabled) return null;
  const publicKeyPem = readSecret('SECRET_SEALING_PUBLIC_KEY');
  return {
    publicUrl: config.publicUrl,
    seal: (input) => sealSecret({ ...input, publicKeyPem }),
  };
}

export async function tenantCommand(
  args: string[],
  bindings: { agents?: AgentHaltPort; provisioner?: TenantProvisioningPort } = {},
): Promise<number> {
  const agents = bindings.agents ?? createStandingAgentHaltPort();
  let parsed:
    | {
        command: 'provision';
        input: Parameters<typeof provisionTenant>[1];
        invitationFile?: string;
      }
    | {
        command: 'suspend' | 'resume';
        input: { organizationId: string; operatorRef: string; reasonCode: string };
      };
  try {
    const [command, ...flags] = args;
    if (command !== 'provision' && command !== 'suspend' && command !== 'resume')
      throw new Error('INVALID_COMMAND');
    const { values } = parseArgs({
      args: flags,
      strict: true,
      allowPositionals: false,
      options: {
        file: { type: 'string', multiple: true },
        'invitation-file': { type: 'string', multiple: true },
      },
    });
    if (values.file?.length !== 1 || !values.file[0]) throw new Error('INVALID_INPUT');
    const stat = statSync(values.file[0]);
    if (!stat.isFile() || stat.size < 1 || stat.size > 1024 * 1024)
      throw new Error('INVALID_INPUT');
    const wire = readFileSync(values.file[0], 'utf8');
    if (Buffer.byteLength(wire) > 1024 * 1024) throw new Error('INVALID_INPUT');
    const data: unknown = JSON.parse(wire);
    if (command === 'provision') {
      const invitationFile = values['invitation-file'];
      const emailed = loadWebConfig().mailEnabled;
      // One copy of the link: the email where mail is on, and the private file where it is not.
      if (
        emailed ? invitationFile !== undefined : invitationFile?.length !== 1 || !invitationFile[0]
      )
        throw new Error('PREREQUISITES_INCOMPLETE');
      parsed = {
        command,
        input: tenantCommandInputSchemas.provision.parse(data),
        ...(invitationFile?.[0] ? { invitationFile: invitationFile[0] } : {}),
      };
    } else {
      if (values['invitation-file']) throw new Error('PREREQUISITES_INCOMPLETE');
      parsed = { command, input: tenantCommandInputSchemas.standing.parse(data) };
    }
  } catch {
    log.error('tenant.refused', { reasonCode: 'INVALID_COMMAND_OR_CONFIGURATION' });
    return 2;
  }
  let database: ReturnType<typeof openAppDatabase> | undefined;
  let operator: ReturnType<typeof openOperatorDatabase> | undefined;
  let file: number | undefined;
  let completed = false;
  try {
    const url = readSecret('DATABASE_URL_APP');
    const mail = parsed.command === 'provision' ? loadInvitationMail() : null;
    if (parsed.command === 'provision' && !bindings.provisioner)
      operator = openOperatorDatabase(readSecret('DATABASE_URL_OPERATOR'));
    if (parsed.command === 'provision' && parsed.invitationFile)
      file = openSync(parsed.invitationFile, 'wx', 0o600);
    database = openAppDatabase(url);
    if (parsed.command === 'provision') {
      const result = await provisionTenant(
        database.db,
        parsed.input,
        bindings.provisioner ?? (operator && createTenantProvisioner(operator.db)),
        async (invitation, { tx, context, invitationId, email }) => {
          if (mail) {
            const queued = await queueInvitationMail(
              tx,
              context,
              { invitationId, email, token: invitation.invitationToken },
              mail,
            );
            // Nobody would ever receive the link, so the workspace is not opened either.
            if (!queued) throw new AppError('TENANT_BUSY');
            return;
          }
          writeFileSync(file!, JSON.stringify(invitation) + '\n', 'utf8');
          fsyncSync(file!);
        },
      );
      completed = true;
      log.info('tenant.provisioned', {
        organizationId: result.organizationId,
        invitation: mail ? 'emailed' : 'written',
      });
    } else {
      const context = createServiceContext(parsed.input.organizationId);
      const standing = parsed;
      await withTenantTx(database.db, context, (tx) =>
        setTenantStandingInTx(
          tx,
          context,
          {
            to: standing.command === 'suspend' ? 'suspended' : 'active',
            reasonCode: standing.input.reasonCode,
            actor: { type: 'operator', ref: standing.input.operatorRef },
          },
          agents,
        ),
      );
      log.info('tenant.standing_changed', { organizationId: context.organizationId });
    }
    return 0;
  } catch (error) {
    log.error('tenant.failed', { errorCode: errorCode(error) });
    return !database || error instanceof AppError ? 2 : 1;
  } finally {
    if (file !== undefined) closeSync(file);
    if (
      file !== undefined &&
      !completed &&
      parsed.command === 'provision' &&
      parsed.invitationFile
    ) {
      try {
        unlinkSync(parsed.invitationFile);
      } catch {
        log.error('tenant.invitation_cleanup_failed', { reasonCode: 'PRIVATE_OUTPUT_UNAVAILABLE' });
      }
    }
    await operator?.close();
    await database?.close();
  }
}
