// Changes the key that stored secrets are sealed to (ADR-073 D2). node dist/ops.js sealing <status|reseal>
// Run it in the platform worker's container, which has both logins it needs and the keys:
//   docker compose run --rm --no-deps worker node dist/ops.js sealing reseal
// `status` only counts. `reseal` goes company by company and puts each secret's data key under the current key;
// the sealed values themselves do not change. It can be stopped at any point and run again. Both end by saying
// whether anything still needs the old key: 0 nothing does, 1 something does, 2 refused. Output is IDs and
// counts, never a secret or a key.
import { readSecret } from '@ensemus/config';
import { appendAudit, openAppDatabase, withTenantTx } from '@ensemus/database';
import { openSecretsDatabase, sealingKeyUse, type SealingKeyUse } from '@ensemus/database/secrets';
import { assertLoginRole, createServiceContext } from '@ensemus/database/service';
import { WEBHOOK_SIGNING_PURPOSE } from '@ensemus/domain/outgoing-webhooks';
import { rotateWebhookSecrets, SecretBroker, type ResealCounts } from '@ensemus/secrets/broker';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { hasPreviousSealingKey, loadSealingKeys } from './sealing-keys';

const log = createLogger('sealing-command');

/** What the command reaches, so its decisions can be tested without a database. */
export type SealingPorts = {
  activeKeyId: string;
  hasPreviousKey: boolean;
  use(): Promise<SealingKeyUse[]>;
  /** Written before anything of the company's changes, so a run that stops half way has still left its mark. */
  recordStart(organizationId: string): Promise<void>;
  resealSecrets(organizationId: string): Promise<ResealCounts>;
  resealWebhooks(organizationId: string): Promise<ResealCounts>;
  now(): number;
};

/** Says what still needs another key than the current one, and answers with the exit status. */
async function report(ports: SealingPorts): Promise<number> {
  const old = (await ports.use()).filter((row) => row.keyId !== ports.activeKeyId);
  const total = (place: SealingKeyUse['place']) =>
    old.filter((row) => row.place === place).reduce((sum, row) => sum + row.count, 0);
  log.info('sealing.secrets_under_old_key', { count: total('secrets') });
  log.info('sealing.webhooks_under_old_key', { count: total('webhooks') });
  // A link in an email cannot be resealed. It is sent or it runs out, and then the database erases it.
  const until = Math.max(0, ...old.map((row) => row.neededUntil?.getTime() ?? 0));
  log.info('sealing.mail_under_old_key', {
    count: total('mail'),
    waitSeconds: until ? Math.max(0, Math.ceil((until - ports.now()) / 1000)) : 0,
  });
  if (old.length > 0) {
    log.warn('sealing.old_key_still_needed', {
      count: old.reduce((sum, row) => sum + row.count, 0),
    });
    return 1;
  }
  log.info('sealing.old_key_not_needed');
  return 0;
}

export async function runSealing(
  command: 'status' | 'reseal',
  ports: SealingPorts,
): Promise<number> {
  if (command === 'status') return report(ports);
  const companies = [
    ...new Set(
      (await ports.use()).flatMap((row) =>
        row.place !== 'mail' && row.keyId !== ports.activeKeyId && row.organizationId
          ? [row.organizationId]
          : [],
      ),
    ),
  ].sort();
  if (companies.length > 0 && !ports.hasPreviousKey) {
    log.error('sealing.refused', { reasonCode: 'PREVIOUS_KEY_MISSING', count: companies.length });
    return 2;
  }
  for (const organizationId of companies) {
    try {
      await ports.recordStart(organizationId);
      const secrets = await ports.resealSecrets(organizationId);
      const webhooks = await ports.resealWebhooks(organizationId);
      const failed = secrets.failed + webhooks.failed;
      log[failed > 0 ? 'warn' : 'info']('sealing.company_done', {
        organizationId,
        count: secrets.resealed + webhooks.resealed,
        failed,
      });
    } catch (error) {
      // The next company goes on, and the count at the end shows what this one still has.
      log.error('sealing.company_failed', { organizationId, errorCode: errorCode(error) });
    }
  }
  return report(ports);
}

export async function sealingCommand(args: string[]): Promise<number> {
  const [command, ...rest] = args;
  if ((command !== 'status' && command !== 'reseal') || rest.length > 0) {
    log.error('sealing.refused', { reasonCode: 'INVALID_COMMAND' });
    return 2;
  }
  let app: ReturnType<typeof openAppDatabase> | undefined;
  let sealed: ReturnType<typeof openSecretsDatabase> | undefined;
  try {
    const keys = loadSealingKeys();
    app = openAppDatabase(readSecret('DATABASE_URL_APP'));
    const { db } = app;
    await assertLoginRole(db, 'ensemus_worker');
    sealed = openSecretsDatabase(readSecret('DATABASE_URL_SECRETS'));
    const secretsDb = sealed.db;
    const broker = new SecretBroker(secretsDb, keys);
    return await runSealing(command, {
      activeKeyId: keys.activeKeyId,
      hasPreviousKey: hasPreviousSealingKey(),
      use: () => sealingKeyUse(secretsDb),
      recordStart: (organizationId) =>
        withTenantTx(db, createServiceContext(organizationId), (tx) =>
          appendAudit(tx, {
            organizationId,
            actorType: 'service',
            action: 'secret.key_change_started',
            targetRef: `sealing_key:${keys.activeKeyId}`,
            decision: 'allow',
            safeReason: 'OPERATOR_KEY_CHANGE',
          }),
        ),
      resealSecrets: (organizationId) => broker.rotateTenant(organizationId),
      resealWebhooks: (organizationId) =>
        rotateWebhookSecrets(
          db,
          keys,
          createServiceContext(organizationId),
          WEBHOOK_SIGNING_PURPOSE,
        ),
      now: Date.now,
    });
  } catch (error) {
    log.error('sealing.failed', { errorCode: errorCode(error) });
    // With no database opened, a setting was missing or a key could not be read.
    return app ? 1 : 2;
  } finally {
    await sealed?.close();
    await app?.close();
  }
}
