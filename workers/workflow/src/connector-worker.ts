// The one process that holds connector credentials and reads what strangers send (ADR-027 D5). It sits
// on an internal network alone: PostgreSQL, Temporal and the egress gateway, and no route anywhere else.
// It polls only the connector queue and runs no workflows. It runs only under the `connectors` profile.
import { createPublicKey } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSaasConfig, readSecret } from '@ensemus/config';
import { loadMcpServerRoute } from '@ensemus/config/business';
import type { Connector } from '@ensemus/connectors';
import { createEmailConnector } from '@ensemus/connectors/email';
import { createGoogleWorkspaceConnector } from '@ensemus/connectors/google';
import { createInboundConnector } from '@ensemus/connectors/inbound';
import { createMcpConnector } from '@ensemus/connectors/mcp';
import { createMicrosoft365Connector } from '@ensemus/connectors/microsoft';
import { createProviderHttpClient } from '@ensemus/connectors/provider-http';
import { createConnectorRegistry } from '@ensemus/connectors/runtime';
import { openAppDatabase } from '@ensemus/database';
import { assertLoginRole } from '@ensemus/database/service';
import { bindCheckoutBillingOrganization, openSecretsDatabase } from '@ensemus/database/secrets';
import { OAUTH_CALLBACK_PATH } from '@ensemus/domain/workspace-suites';
import { SecretBroker } from '@ensemus/secrets/broker';
import { sealSecret } from '@ensemus/secrets/seal';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { AesGcmPayloadCodec } from '@ensemus/workflows/codec';
import { createConnectorSyncActivities } from '@ensemus/workflows/connector-sync-activities';
import { CONNECTOR_TASK_QUEUE } from '@ensemus/workflows/constants';
import { createExternalActionConnectorActivities } from '@ensemus/workflows/external-action-activities';
import { createKnowledgeConnectorActivities } from '@ensemus/workflows/knowledge-connector-activities';
import { createMcpActivities } from '@ensemus/workflows/mcp-activities';
import { createOAuthExchangeActivities } from '@ensemus/workflows/oauth-exchange-activities';
import { createPaymentConnectorActivities } from '@ensemus/workflows/payment-activities';
import { createSuiteReadActivities } from '@ensemus/workflows/suite-read-activities';
import { createSuiteUpkeepActivities } from '@ensemus/workflows/suite-upkeep-activities';
import { createTemporalLogger } from '@ensemus/workflows/safe-logger';
import { createTaxActivities } from '@ensemus/workflows/tax-activities';
import { createWebhookActivities } from '@ensemus/workflows/webhook-activities';
import { NativeConnection, Runtime, Worker } from '@temporalio/worker';
import {
  connectorNetwork,
  platformOAuthClients,
  providerRoutes,
  suiteConnectorDeps,
  suiteMailIdDomain,
} from './connector-composition';
import { createPaymentRuntimeOptions } from './payment-composition';
import { createPaymentWebhookAttester } from './payment-webhook-attester';
import { composeCheckout, createCheckoutAttesters } from './checkout-composition';
import { createStandingAgentHaltPort } from '@ensemus/application/saas/standing-agent-port';
import { createCheckoutConnectorActivities } from '@ensemus/workflows/checkout-activities';
import {
  assertActivityCapacity,
  connectorActivitySlots,
  connectorDatabasePool,
} from './worker-limits';
import { createMeetingImportConnectorActivities } from '@ensemus/workflows/meeting-import-activities';
import { businessConnectorsFrom } from './business-connectors';
import { loadSealingKeys } from './sealing-keys';

const log = createLogger('connector-worker');
const here = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  // A bad cap stops the worker before it connects to anything (worker-limits.ts).
  const activitySlots = connectorActivitySlots();
  const databasePool = connectorDatabasePool(activitySlots);
  assertActivityCapacity(databasePool, activitySlots);
  // Must run first. The SDK's default logger would print activity error messages.
  Runtime.install({
    logger: createTemporalLogger(log),
    telemetryOptions: { logging: { filter: 'WARN', forward: {} } },
  });
  const connection = await NativeConnection.connect({
    address: process.env.TEMPORAL_ADDRESS ?? 'temporal:7233',
  });
  const app = openAppDatabase(readSecret('DATABASE_URL_APP'), { max: databasePool });
  // Its own login, never the web tier's (ADR-039 D1).
  await assertLoginRole(app.db, 'ensemus_connector');
  const secretsDb = openSecretsDatabase(readSecret('DATABASE_URL_SECRETS'));
  const sealingKey = readSecret('SECRET_SEALING_PRIVATE_KEY');
  const secrets = new SecretBroker(secretsDb.db, loadSealingKeys());
  // Sealing needs only the public half. The exchange seals the credential it was given and never reads it back.
  const sealingPublicKeyPem = createPublicKey(sealingKey)
    .export({ type: 'spki', format: 'pem' })
    .toString();
  // The one tool server an operator gave a gateway (ADR-029 D11). None unless it is set, and refused in Cloud.
  const toolServer = loadMcpServerRoute();
  const http = createProviderHttpClient({
    routes: providerRoutes(),
    ...(toolServer ? { mcpTlsName: toolServer.tlsName } : {}),
  });
  const platformClients = platformOAuthClients();
  // A bad explicit Message-ID domain stops the worker here. With none, suite mail is refused unsent,
  // and nothing else is affected.
  const messageIdDomain = suiteMailIdDomain();
  if (!messageIdDomain) log.warn('connector_worker.mail_id_domain_missing', {});
  const suiteDeps = suiteConnectorDeps({
    database: app.db,
    secrets,
    http,
    platformClients,
    messageIdDomain,
  });
  // Hosted checkout (ADR-032 D4a). Nothing unless the server names a provider; then only what it names.
  const checkout = composeCheckout();
  const checkoutAttesters = createCheckoutAttesters(secretsDb.db);
  const deps = {
    database: app.db,
    registry: createConnectorRegistry([
      createEmailConnector({
        tls: process.env.ENSEMUS_SMTP_TLS === 'none' ? 'none' : 'required',
        messageIdDomain: process.env.ENSEMUS_SMTP_MESSAGE_ID_DOMAIN ?? 'ensemus.invalid',
      }),
      createInboundConnector(),
      createGoogleWorkspaceConnector(suiteDeps),
      createMicrosoft365Connector(suiteDeps),
      ...checkout.connectors,
      ...businessConnectorsFrom(process.env, app.db),
      ...(toolServer ? [createMcpConnector({ http }) as Connector] : []),
    ]),
    secrets,
    network: connectorNetwork(),
  };
  // M8 (ADR-032 D4, D4a). The owner chose Paddle, Payme and Click (2026-11-11), all customer-initiated: the
  // registry answers only the ones this server names, and each answers a merchant-initiated charge with
  // `not_sent` and no contact. Unconfigured, `get` answers null and every charge is refused as before.
  // Paddle's tax applies only to Paddle's currencies; any other invoice keeps its approved treatment.
  const saas = loadSaasConfig();
  // Before any callback can be handled: the database takes one from this organization and no other.
  if (saas.billingOrganizationId)
    await bindCheckoutBillingOrganization(secretsDb.db, saas.billingOrganizationId);
  const paymentDeps = {
    ...deps,
    billingEnabled: saas.billingEnabled,
    paymentProcessor: saas.paymentProcessor,
    processors: checkout.processors,
    billingOrganizationId: saas.billingOrganizationId,
    billingConnectionId: saas.billingConnectionId,
    tax: checkout.tax,
  };
  const agents = createStandingAgentHaltPort();
  const worker = await Worker.create({
    connection,
    namespace: process.env.TEMPORAL_NAMESPACE ?? 'default',
    taskQueue: CONNECTOR_TASK_QUEUE,
    maxConcurrentActivityTaskExecutions: activitySlots,
    activities: {
      ...createExternalActionConnectorActivities(deps),
      ...createWebhookActivities({
        ...deps,
        attestPaymentWebhook: createPaymentWebhookAttester(secretsDb.db),
        checkoutWebhook: { billingOrganizationId: saas.billingOrganizationId, agents },
        attestCheckoutCallback: checkoutAttesters.callback,
        paymentWebhook: {
          billingOrganizationId: saas.billingOrganizationId,
          billingConnectionId: saas.billingConnectionId,
          processor: saas.paymentProcessor,
        },
      }),
      ...createConnectorSyncActivities(deps),
      ...createKnowledgeConnectorActivities(deps),
      // Asks each connected tool server what it offers. It is kept for an administrator to review.
      ...createMcpActivities(deps),
      ...createOAuthExchangeActivities({
        database: app.db,
        secrets,
        http,
        platformClients,
        seal: (input) => sealSecret({ ...input, publicKeyPem: sealingPublicKeyPem }),
        // Providers require the very redirect URI the authorize URL named, so it comes from the same
        // public origin the web tier builds it from. Without one every exchange fails with a code,
        // and nothing else here needs it, so an install that only sends email still starts.
        redirectUri: process.env.ENSEMUS_PUBLIC_URL
          ? `${process.env.ENSEMUS_PUBLIC_URL}${OAUTH_CALLBACK_PATH}`
          : '',
      }),
      ...createSuiteUpkeepActivities({ database: app.db, secrets }),
      // Agents' suite reads (ADR-038 D6). The agent workflow schedules this here by IDs, because only this
      // process holds the credential; the agent worker collects the output it writes.
      ...createSuiteReadActivities(deps),
      // No native processor is selected. The composition supplies real standing/broker ports while
      // dispatch stays unavailable; it never fills origin/merchant identity from manifest or empty config.
      ...createPaymentConnectorActivities(
        paymentDeps,
        createPaymentRuntimeOptions(paymentDeps, secretsDb.db),
      ),
      ...createTaxActivities(paymentDeps),
      ...createCheckoutConnectorActivities({
        database: app.db,
        paddle: checkout.paddle,
        attestLookup: checkoutAttesters.lookup,
        agents,
      }),
      ...createMeetingImportConnectorActivities(deps),
    },
    dataConverter: {
      payloadCodecs: [new AesGcmPayloadCodec(readSecret('TEMPORAL_CODEC_KEY'))],
      failureConverterPath: path.join(here, 'failure-converter.cjs'),
    },
  });

  // The container health check reads this file. Crashes stop updates, so they are never hidden.
  const beat = () => writeFileSync('/tmp/worker-alive', String(Date.now()));
  beat();
  const timer = setInterval(beat, 5_000);
  timer.unref();

  log.info('connector_worker.started', { taskQueue: CONNECTOR_TASK_QUEUE, count: activitySlots });
  await worker.run();
  log.info('connector_worker.stopped');
  await app.close();
  await secretsDb.close();
  await connection.close();
}

main().catch((error: unknown) => {
  log.error('connector_worker.crashed', { errorCode: errorCode(error) });
  process.exit(1);
});
