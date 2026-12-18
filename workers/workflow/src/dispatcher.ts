// The outbox dispatcher (ADR-024 D3). The only path from committed business state to Temporal: the
// web tier has no client and no network route. Delivery is at least once, so every action here is
// idempotent, and a crash just repeats it.
import { writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTelemetryConfig, readSecret } from '@ensemus/config';
import {
  dispatchDueEvents,
  eventBacklog,
  listScheduleReconciliationTenants,
  openDispatcherDatabase,
  processWakeTargets,
  type DispatchableEvent,
} from '@ensemus/database/dispatcher';
import {
  AGENT_RUN_CONTROL_REQUESTED,
  AGENT_RUN_REQUESTED,
  AGGREGATE_MODEL_PROFILE,
  MODEL_PROFILE_PROBE_REQUESTED,
} from '@ensemus/domain/ai-events';
import {
  AGGREGATE_FEDERATION_GRANT,
  AGGREGATE_FEDERATION_ITEM,
  FEDERATION_GRANT_ACCEPTED,
  FEDERATION_GRANT_ENDED,
  FEDERATION_ITEM_PUBLISHED,
  FEDERATION_ITEM_WITHDRAWN,
} from '@ensemus/domain/federation-events';
import {
  AGGREGATE_CONNECTION,
  AGGREGATE_EXTERNAL_ACTION,
  AGGREGATE_WEBHOOK_DELIVERY,
  CONNECTION_REVOKED,
  CONNECTOR_SYNC_REQUESTED,
  EXTERNAL_ACTION_READY,
  WEBHOOK_RECEIVED,
} from '@ensemus/domain/integration-events';
import {
  AGGREGATE_CLIENT_ONBOARDING,
  AGGREGATE_KNOWLEDGE_ANSWER,
  AGGREGATE_KNOWLEDGE_DOCUMENT,
  AGGREGATE_KNOWLEDGE_SOURCE,
  CLIENT_ONBOARDING_REQUESTED,
  KNOWLEDGE_ANSWER_REQUESTED,
  KNOWLEDGE_DOCUMENT_RECEIVED,
  KNOWLEDGE_RECORD_CLOSED,
  KNOWLEDGE_SOURCE_CLOSED,
} from '@ensemus/domain/knowledge-events';
import {
  AGGREGATE_OBJECT_MIGRATION,
  AGGREGATE_PROCESS_RUN,
  AGGREGATE_SIMULATION_RUN,
  OBJECT_MIGRATION_REQUESTED,
  PROCESS_RUN_REQUESTED,
  PROCESS_RUN_STOP_REQUESTED,
  PROCESS_RUN_WAKE,
  SIMULATION_REQUESTED,
} from '@ensemus/domain/product-events';
import {
  AGGREGATE_ORGANIZATION_EXPORT,
  ORGANIZATION_EXPORT_REQUESTED,
} from '@ensemus/domain/sovereign-events';
import {
  AGGREGATE_MEETING_DERIVATION,
  AGGREGATE_MEETING_IMPORT,
  MEETING_DERIVATION_REQUESTED,
  MEETING_IMPORT_REQUESTED,
} from '@ensemus/domain/expansion-events';
import {
  AGGREGATE_MARKETPLACE_INSTALLATION,
  AGGREGATE_SANDBOX_RUN,
  AGGREGATE_SKILL_VERSION,
  MARKETPLACE_INSTALL_REQUESTED,
  SANDBOX_RUN_CANCEL_REQUESTED,
  SANDBOX_RUN_REQUESTED,
  SKILL_VERSION_UPLOADED,
} from '@ensemus/domain/skill-events';
import { TOMBSTONE_RECORDED } from '@ensemus/domain/tombstone-ledger';
import {
  AGGREGATE_OAUTH_AUTHORIZATION,
  OAUTH_AUTHORIZATION_CODE_RECEIVED,
  OAUTH_AUTHORIZATION_ENDED,
} from '@ensemus/domain/workspace-suites';
import { MODEL_JOB_REQUESTED, AGGREGATE_MODEL_JOB } from '@ensemus/domain/knowledge-models';
import {
  knowledgeModelJobInputSchema,
  knowledgeModelJobWorkflowIdFor,
} from '@ensemus/workflows/knowledge-model-job-schemas';
import {
  AGGREGATE_OFFBOARDING,
  AGGREGATE_PAYMENT,
  AGGREGATE_PAYMENT_WEBHOOK_EVENT,
  OFFBOARDING_REQUESTED,
  OFFBOARDING_RESUMED,
  PAYMENT_EVENT_RECEIVED,
  CHECKOUT_REQUESTED,
  AGGREGATE_CHECKOUT,
  PAYMENT_REQUESTED,
  RETENTION_RULE_SET,
  SUBSCRIPTION_STARTED,
  TENANT_SCHEDULES_ENDED,
} from '@ensemus/saas/events';
import { S3ObjectStore } from '@ensemus/storage';
import { createLogger, errorCode } from '@ensemus/telemetry';
import { withSpan } from '@ensemus/telemetry/tracing';
import { AesGcmPayloadCodec } from '@ensemus/workflows/codec';
import {
  agentEvaluationInputSchema,
  agentEvaluationWorkflowIdFor,
  modelProbeInputSchema,
  modelProbeWorkflowIdFor,
} from '@ensemus/workflows/agent-schemas';
import { AGENT_EVALUATION_REQUESTED, AGGREGATE_AGENT_EVALUATION } from '@ensemus/domain/ai-events';
import { AGENT_RUN_CONTROL_SIGNAL, PLATFORM_TASK_QUEUE } from '@ensemus/workflows/constants';
import {
  clientOnboardingInputSchema,
  clientOnboardingWorkflowIdFor,
  knowledgeAnswerInputSchema,
  knowledgeAnswerWorkflowIdFor,
  knowledgeIngestInputSchema,
  knowledgeIngestWorkflowIdFor,
  knowledgePurgeInputSchema,
  knowledgePurgeWorkflowIdFor,
  knowledgeSweepScheduleIdFor,
} from '@ensemus/workflows/knowledge-schemas';
import {
  objectMigrationInputSchema,
  objectMigrationWorkflowIdFor,
  PROCESS_RUN_WAKE_SIGNAL,
  processRunInputSchema,
  processRunWorkflowIdFor,
  simulationInputSchema,
  simulationWorkflowIdFor,
} from '@ensemus/workflows/product-schemas';
import {
  BILLING_SWEEP_INTERVAL_SECONDS,
  billingScheduleIdFor,
  offboardingInputSchema,
  offboardingWorkflowIdFor,
  paymentEventInputSchema,
  paymentEventWorkflowIdFor,
  checkoutInputSchema,
  checkoutWorkflowIdFor,
  paymentInputSchema,
  paymentWorkflowIdFor,
  RETENTION_SWEEP_INTERVAL_SECONDS,
  retentionScheduleIdFor,
} from '@ensemus/workflows/saas-schemas';
import {
  connectorRevokeWorkflowIdFor,
  connectorSyncInputSchema,
  connectorSyncWorkflowIdFor,
  externalActionInputSchema,
  externalActionWorkflowIdFor,
  oauthExchangeInputSchema,
  oauthExchangeWorkflowIdFor,
  organizationExportInputSchema,
  organizationExportWorkflowIdFor,
  meetingDerivationInputSchema,
  meetingDerivationWorkflowIdFor,
  meetingImportInputSchema,
  meetingImportWorkflowIdFor,
  federationDeliveryWorkflowIdFor,
  federationGrantAcceptedInputSchema,
  federationGrantAcceptedWorkflowIdFor,
  federationGrantEndedInputSchema,
  federationItemInputSchema,
  federationPurgeWorkflowIdFor,
  federationWithdrawalWorkflowIdFor,
  reminderScheduleIdFor,
  suiteUpkeepScheduleIdFor,
  automationScheduleIdFor,
  suiteUpkeepWorkflowIdFor,
  tenantInputSchema,
  marketplaceInstallInputSchema,
  marketplaceInstallWorkflowIdFor,
  sandboxRunInputSchema,
  sandboxRunWorkflowIdFor,
  skillVerificationInputSchema,
  skillVerificationWorkflowIdFor,
  webhookDeliveryInputSchema,
  webhookWorkflowIdFor,
  workflowIdFor,
  workInputSchema,
  type WorkInput,
} from '@ensemus/workflows/schemas';
import {
  Client,
  ScheduleNotFoundError,
  WorkflowExecutionAlreadyStartedError,
  WorkflowNotFoundError,
} from '@temporalio/client';
import { classifyDeliveryError, needsOnlyTheStore } from './dispatch-errors';
import { recordPurgeStartFor, startRecordPurge } from './record-purge-route';
import { openDispatcherConnection } from './temporal-connection';
import { createLedgerWriter } from './tombstone-ledger';
import { createBackgroundReconciliation } from './background-reconciliation';
import { ensureTenantSchedule } from './tenant-schedules';

const log = createLogger('dispatcher');
const here = path.dirname(fileURLToPath(import.meta.url));
const IDLE_MS = 500;
const REMINDER_INTERVAL_SECONDS = 15 * 60;
/** How often a tenant's connector content is looked at. A revoke does not wait for this (ADR-029 D1). */
const KNOWLEDGE_SWEEP_INTERVAL_SECONDS = 15 * 60;
/**
 * How often a tenant's consent attempts and directories are looked after (ADR-038 D1, D4). Ending an
 * attempt does not wait for this, and a directory goes stale over a day, so this is well inside both.
 */
const SUITE_UPKEEP_INTERVAL_SECONDS = 15 * 60;
/** Telegram commands, rules and digests (ADR-052 on): a person waiting on a chat reply waits this long at most. */
const AUTOMATION_INTERVAL_SECONDS = 60;
/** One Temporal call may never hold up the signals behind it for longer than this. */
const CALL_DEADLINE_MS = 10_000;
/** How often to try checking the reminder schedules again if Temporal was down at startup. */
const RECONCILE_RETRY_MS = 60_000;
/**
 * One ledger write may hold up the events behind it for about this long, like a Temporal call, and
 * the outbox retries. A store that is only cold needs some of it: SeaweedFS took over 4 seconds for
 * its first write on a new stack, and a limit under that would miss for no reason.
 */
const LEDGER_REQUEST_MS = CALL_DEADLINE_MS;
/** How often to say so if tombstones are waiting to reach the ledger (ADR-026). */
const LEDGER_BACKLOG_CHECK_MS = 60_000;

async function main() {
  const tracingConfig = loadTelemetryConfig();
  const release = process.env.ENSEMUS_RELEASE;
  // Only when an operator named a collector, so that a default install never loads the SDK (ADR-037 D3).
  const tracing = tracingConfig.enabled
    ? await (
        await import('@ensemus/telemetry/otel')
      ).startTelemetry('dispatcher', tracingConfig, release ? { release } : {})
    : null;
  const connection = openDispatcherConnection(process.env.TEMPORAL_ADDRESS ?? 'temporal:7233');
  const client = new Client({
    connection,
    namespace: process.env.TEMPORAL_NAMESPACE ?? 'default',
    dataConverter: {
      payloadCodecs: [new AesGcmPayloadCodec(readSecret('TEMPORAL_CODEC_KEY'))],
      failureConverterPath: path.join(here, 'failure-converter.cjs'),
    },
  });
  const { db, close } = openDispatcherDatabase(readSecret('DATABASE_URL_DISPATCHER'));
  // Its own credential, which reaches the ledger and no customer's bytes (ADR-026).
  const writeLedgerEntry = createLedgerWriter(
    new S3ObjectStore({
      endpoint: process.env.OBJECT_STORAGE_ENDPOINT ?? 'http://objects:8333',
      bucket: process.env.OBJECT_STORAGE_BUCKET ?? 'ensemus',
      accessKey: readSecret('OBJECT_STORAGE_LEDGER_ACCESS_KEY'),
      secretKey: readSecret('OBJECT_STORAGE_LEDGER_SECRET_KEY'),
      requestTimeoutMs: LEDGER_REQUEST_MS,
      maxAttempts: 1,
    }),
  );

  const ensureReminderSchedules = async (organizationId: string, reconcile = false) => {
    for (const target of [
      {
        scheduleId: reminderScheduleIdFor(organizationId),
        workflowType: 'tenantRemindersWorkflow',
        everySeconds: REMINDER_INTERVAL_SECONDS,
      },
      {
        scheduleId: knowledgeSweepScheduleIdFor(organizationId),
        workflowType: 'knowledgeSweepWorkflow',
        everySeconds: KNOWLEDGE_SWEEP_INTERVAL_SECONDS,
      },
      {
        scheduleId: suiteUpkeepScheduleIdFor(organizationId),
        workflowType: 'suiteUpkeepWorkflow',
        everySeconds: SUITE_UPKEEP_INTERVAL_SECONDS,
      },
      {
        scheduleId: automationScheduleIdFor(organizationId),
        workflowType: 'tenantAutomationWorkflow',
        everySeconds: AUTOMATION_INTERVAL_SECONDS,
      },
    ]) {
      await ensureTenantSchedule(client.schedule, { ...target, organizationId }, reconcile);
    }
  };

  /** A tenant that is leaving stops being swept. Finding a schedule already gone is success. */
  const endTenantSchedules = async (organizationId: string) => {
    for (const scheduleId of [
      reminderScheduleIdFor(organizationId),
      knowledgeSweepScheduleIdFor(organizationId),
      suiteUpkeepScheduleIdFor(organizationId),
      automationScheduleIdFor(organizationId),
      billingScheduleIdFor(organizationId),
      retentionScheduleIdFor(organizationId),
    ]) {
      try {
        await client.schedule.getHandle(scheduleId).delete();
      } catch (error) {
        if (!(error instanceof ScheduleNotFoundError)) throw error;
      }
    }
  };

  /** Starts a workflow whose ID can only ever run once. Finding it started or finished is success. */
  const startOnce = async <I>(
    workflowType: string,
    start: { input: I; workflowIdFor: (input: I) => string },
  ) => {
    try {
      await client.workflow.start(workflowType, {
        args: [start.input],
        taskQueue: PLATFORM_TASK_QUEUE,
        workflowId: start.workflowIdFor(start.input),
        workflowIdReusePolicy: 'REJECT_DUPLICATE',
      });
    } catch (error) {
      if (!(error instanceof WorkflowExecutionAlreadyStartedError)) throw error;
    }
  };

  const deliver = async (event: DispatchableEvent) => {
    // Existing committed outcomes wake their exact process, including manual owner confirmation.
    // Duplicate delivery is harmless; every Activity rechecks current authority and real receipts.
    for (const processRunId of await processWakeTargets(db, event)) {
      try {
        await client.workflow
          .getHandle(
            processRunWorkflowIdFor(
              processRunInputSchema.parse({
                organizationId: event.organizationId,
                processRunId,
              }),
            ),
          )
          .signal(PROCESS_RUN_WAKE_SIGNAL);
      } catch (error) {
        // A process not started yet reads committed state on its first Activity. A finished one
        // stays finished. The durable timer still covers a signal that arrives between checks.
        if (!(error instanceof WorkflowNotFoundError)) throw error;
      }
    }
    const input: WorkInput | null =
      event.aggregateType === 'work_unit'
        ? workInputSchema.parse({
            organizationId: event.organizationId,
            workUnitId: event.aggregateId,
          })
        : null;

    switch (event.eventType) {
      case 'work.execution_requested':
        if (!input) return;
        try {
          await client.workflow.start('workUnitWorkflow', {
            args: [input],
            taskQueue: PLATFORM_TASK_QUEUE,
            workflowId: workflowIdFor(input),
            // A finished workflow may run again after an authorized retry. A live one may not.
            workflowIdReusePolicy: 'ALLOW_DUPLICATE',
          });
        } catch (error) {
          // Not an outage, so not worth holding the batch for. If that open run can never claim this
          // request, it stays standing, and the tenant's upkeep asks again.
          if (!(error instanceof WorkflowExecutionAlreadyStartedError)) throw error;
        }
        return;

      case 'approval.resolved':
        if (!input) return;
        try {
          await client.workflow.getHandle(workflowIdFor(input)).signal('approvalResolved');
        } catch (error) {
          // Approvals on manual work have no workflow to tell.
          if (!(error instanceof WorkflowNotFoundError)) throw error;
        }
        return;

      case 'work.stop_requested':
        if (!input) return;
        try {
          await client.workflow.getHandle(workflowIdFor(input)).cancel();
        } catch (error) {
          if (!(error instanceof WorkflowNotFoundError)) throw error;
        }
        return;

      // An agent run uses the Work Unit's standard workflow ID, so approval.resolved and
      // work.stop_requested above reach it unchanged, and the stranded-run sweep probes the right
      // thing (ADR-028 FD-1). The first Activity finds the queued run in PostgreSQL. If a workflow is
      // already open on this work, the request stands and is picked up from there.
      case AGENT_RUN_REQUESTED:
        if (!input) return;
        try {
          await client.workflow.start('agentRunWorkflow', {
            args: [input],
            taskQueue: PLATFORM_TASK_QUEUE,
            workflowId: workflowIdFor(input),
            workflowIdReusePolicy: 'ALLOW_DUPLICATE',
          });
        } catch (error) {
          if (!(error instanceof WorkflowExecutionAlreadyStartedError)) throw error;
        }
        return;

      // A wake-up. The stop or pause itself is already committed in ai.run_controls, and each step
      // rechecks it, so a lost signal delays this and cannot lose it.
      case AGENT_RUN_CONTROL_REQUESTED:
        if (!input) return;
        try {
          await client.workflow.getHandle(workflowIdFor(input)).signal(AGENT_RUN_CONTROL_SIGNAL);
        } catch (error) {
          if (!(error instanceof WorkflowNotFoundError)) throw error;
        }
        return;

      case MODEL_PROFILE_PROBE_REQUESTED: {
        if (event.aggregateType !== AGGREGATE_MODEL_PROFILE) return;
        const probeInput = modelProbeInputSchema.parse({
          organizationId: event.organizationId,
          modelProfileId: event.aggregateId,
        });
        try {
          await client.workflow.start('modelProbeWorkflow', {
            args: [probeInput],
            taskQueue: PLATFORM_TASK_QUEUE,
            workflowId: modelProbeWorkflowIdFor(probeInput),
            workflowIdReusePolicy: 'ALLOW_DUPLICATE',
          });
        } catch (error) {
          if (!(error instanceof WorkflowExecutionAlreadyStartedError)) throw error;
        }
        return;
      }

      // Each request is a check of its own and runs once, ever, so an event delivered twice finds the first.
      case AGENT_EVALUATION_REQUESTED:
        if (event.aggregateType !== AGGREGATE_AGENT_EVALUATION) return;
        await startOnce('agentEvaluationWorkflow', {
          input: agentEvaluationInputSchema.parse({
            organizationId: event.organizationId,
            evaluationId: event.aggregateId,
          }),
          workflowIdFor: agentEvaluationWorkflowIdFor,
        });
        return;

      case 'organization.created':
        await ensureReminderSchedules(event.organizationId);
        return;

      case TOMBSTONE_RECORDED:
        await writeLedgerEntry(event);
        return;

      // An effect belongs to one run, ever. A finished run stays finished, so an event delivered again
      // can never start a second send, whatever this intent's row says by then (ADR-027 D2).
      case EXTERNAL_ACTION_READY:
        if (event.aggregateType !== AGGREGATE_EXTERNAL_ACTION) return;
        await startOnce('externalActionWorkflow', {
          input: externalActionInputSchema.parse({
            organizationId: event.organizationId,
            externalActionId: event.aggregateId,
          }),
          workflowIdFor: externalActionWorkflowIdFor,
        });
        return;

      case WEBHOOK_RECEIVED:
        if (event.aggregateType !== AGGREGATE_WEBHOOK_DELIVERY) return;
        await startOnce('webhookDeliveryWorkflow', {
          input: webhookDeliveryInputSchema.parse({
            organizationId: event.organizationId,
            deliveryId: event.aggregateId,
          }),
          workflowIdFor: webhookWorkflowIdFor,
        });
        return;

      // ADR-038 D1. A code is single use, so its exchange runs once, ever: a repeated event finds the
      // first run, started or finished, and never sends the code again.
      case OAUTH_AUTHORIZATION_CODE_RECEIVED:
        if (event.aggregateType !== AGGREGATE_OAUTH_AUTHORIZATION) return;
        await startOnce('oauthExchangeWorkflow', {
          input: oauthExchangeInputSchema.parse({
            organizationId: event.organizationId,
            authorizationId: event.aggregateId,
          }),
          workflowIdFor: oauthExchangeWorkflowIdFor,
        });
        return;

      // The web tier ended an attempt early. Its sealed values are revoked now, not at the next sweep. One
      // run per attempt, so a repeated event finds it, started or finished.
      case OAUTH_AUTHORIZATION_ENDED:
        if (event.aggregateType !== AGGREGATE_OAUTH_AUTHORIZATION) return;
        await startOnce('suiteUpkeepWorkflow', {
          input: tenantInputSchema.parse({ organizationId: event.organizationId }),
          workflowIdFor: (tenant) =>
            suiteUpkeepWorkflowIdFor(tenant.organizationId, event.aggregateId),
        });
        return;

      // M7 (ADR-031). Each starts once, ever, as an external action does: an event delivered again finds
      // the finished run, and the row in PostgreSQL says the rest.
      case SIMULATION_REQUESTED:
        if (event.aggregateType !== AGGREGATE_SIMULATION_RUN) return;
        await startOnce('simulationWorkflow', {
          input: simulationInputSchema.parse({
            organizationId: event.organizationId,
            simulationId: event.aggregateId,
          }),
          workflowIdFor: simulationWorkflowIdFor,
        });
        return;

      case PROCESS_RUN_REQUESTED:
        if (event.aggregateType !== AGGREGATE_PROCESS_RUN) return;
        await startOnce('processRunWorkflow', {
          input: processRunInputSchema.parse({
            organizationId: event.organizationId,
            processRunId: event.aggregateId,
          }),
          workflowIdFor: processRunWorkflowIdFor,
        });
        return;

      // Only saves waiting for the run's next check. A stop is already committed by the time this goes.
      case PROCESS_RUN_WAKE:
      case PROCESS_RUN_STOP_REQUESTED:
        if (event.aggregateType !== AGGREGATE_PROCESS_RUN) return;
        try {
          await client.workflow
            .getHandle(
              processRunWorkflowIdFor(
                processRunInputSchema.parse({
                  organizationId: event.organizationId,
                  processRunId: event.aggregateId,
                }),
              ),
            )
            .signal(PROCESS_RUN_WAKE_SIGNAL);
        } catch (error) {
          if (!(error instanceof WorkflowNotFoundError)) throw error;
        }
        return;

      case OBJECT_MIGRATION_REQUESTED:
        if (event.aggregateType !== AGGREGATE_OBJECT_MIGRATION) return;
        await startOnce('objectMigrationWorkflow', {
          input: objectMigrationInputSchema.parse({
            organizationId: event.organizationId,
            migrationId: event.aggregateId,
          }),
          workflowIdFor: objectMigrationWorkflowIdFor,
        });
        return;

      // Revoked is final, so this runs once, and an open sync run can never swallow it. That run may
      // have read the row before the revoke committed, so it does not cover this, and this run does.
      case CONNECTION_REVOKED:
        if (event.aggregateType !== AGGREGATE_CONNECTION) return;
        await startOnce('connectorSyncWorkflow', {
          input: connectorSyncInputSchema.parse({
            organizationId: event.organizationId,
            connectionId: event.aggregateId,
          }),
          workflowIdFor: connectorRevokeWorkflowIdFor,
        });
        return;

      // One archive, one run, however many times the event is delivered (ADR-030 D7).
      case ORGANIZATION_EXPORT_REQUESTED:
        if (event.aggregateType !== AGGREGATE_ORGANIZATION_EXPORT) return;
        await startOnce('organizationExportWorkflow', {
          input: organizationExportInputSchema.parse({
            organizationId: event.organizationId,
            exportId: event.aggregateId,
          }),
          workflowIdFor: organizationExportWorkflowIdFor,
        });
        return;

      // Unlike those, this one is run again each time something asks. An open run covers it.
      case CONNECTOR_SYNC_REQUESTED: {
        if (event.aggregateType !== AGGREGATE_CONNECTION) return;
        const syncInput = connectorSyncInputSchema.parse({
          organizationId: event.organizationId,
          connectionId: event.aggregateId,
        });
        try {
          await client.workflow.start('connectorSyncWorkflow', {
            args: [syncInput],
            taskQueue: PLATFORM_TASK_QUEUE,
            workflowId: connectorSyncWorkflowIdFor(syncInput),
            workflowIdReusePolicy: 'ALLOW_DUPLICATE',
          });
        } catch (error) {
          if (!(error instanceof WorkflowExecutionAlreadyStartedError)) throw error;
        }
        return;
      }

      // M5 (ADR-029). Each ID can only ever run once: one document, one source's purge, one question.
      case KNOWLEDGE_DOCUMENT_RECEIVED:
        if (event.aggregateType !== AGGREGATE_KNOWLEDGE_DOCUMENT) return;
        await startOnce('knowledgeIngestWorkflow', {
          input: knowledgeIngestInputSchema.parse({
            organizationId: event.organizationId,
            documentId: event.aggregateId,
          }),
          workflowIdFor: knowledgeIngestWorkflowIdFor,
        });
        return;

      case KNOWLEDGE_SOURCE_CLOSED:
        if (event.aggregateType !== AGGREGATE_KNOWLEDGE_SOURCE) return;
        await startOnce('knowledgePurgeWorkflow', {
          input: knowledgePurgeInputSchema.parse({
            organizationId: event.organizationId,
            sourceId: event.aggregateId,
          }),
          workflowIdFor: knowledgePurgeWorkflowIdFor,
        });
        return;

      // A typed record was deleted: purge what a delegated child copied from it (ADR-028 item 8a). The
      // knowledge sweep restarts any purge PostgreSQL does not yet prove, so this is the fast path only.
      case KNOWLEDGE_RECORD_CLOSED: {
        const start = recordPurgeStartFor(event);
        if (!start) return;
        await startRecordPurge(client, start);
        return;
      }

      case MODEL_JOB_REQUESTED:
        if (event.aggregateType !== AGGREGATE_MODEL_JOB) return;
        await startOnce('knowledgeModelJobWorkflow', {
          input: knowledgeModelJobInputSchema.parse({
            organizationId: event.organizationId,
            jobId: event.aggregateId,
          }),
          workflowIdFor: knowledgeModelJobWorkflowIdFor,
        });
        return;

      case KNOWLEDGE_ANSWER_REQUESTED:
        if (event.aggregateType !== AGGREGATE_KNOWLEDGE_ANSWER) return;
        await startOnce('knowledgeAnswerWorkflow', {
          input: knowledgeAnswerInputSchema.parse({
            organizationId: event.organizationId,
            answerId: event.aggregateId,
          }),
          workflowIdFor: knowledgeAnswerWorkflowIdFor,
        });
        return;

      case CLIENT_ONBOARDING_REQUESTED:
        if (event.aggregateType !== AGGREGATE_CLIENT_ONBOARDING) return;
        await startOnce('clientOnboardingWorkflow', {
          input: clientOnboardingInputSchema.parse({
            organizationId: event.organizationId,
            onboardingId: event.aggregateId,
          }),
          workflowIdFor: clientOnboardingWorkflowIdFor,
        });
        return;

      // M8 (ADR-032). Charging belongs to one run, ever, as an external action does (ADR-027 D2).
      case SUBSCRIPTION_STARTED:
        await ensureTenantSchedule(client.schedule, {
          organizationId: event.organizationId,
          scheduleId: billingScheduleIdFor(event.organizationId),
          workflowType: 'billingCycleWorkflow',
          everySeconds: BILLING_SWEEP_INTERVAL_SECONDS,
        });
        return;

      case RETENTION_RULE_SET:
        await ensureTenantSchedule(client.schedule, {
          organizationId: event.organizationId,
          scheduleId: retentionScheduleIdFor(event.organizationId),
          workflowType: 'retentionSweepWorkflow',
          everySeconds: RETENTION_SWEEP_INTERVAL_SECONDS,
        });
        return;

      case PAYMENT_REQUESTED:
        if (event.aggregateType !== AGGREGATE_PAYMENT) return;
        await startOnce('paymentWorkflow', {
          input: paymentInputSchema.parse({
            organizationId: event.organizationId,
            paymentId: event.aggregateId,
          }),
          workflowIdFor: paymentWorkflowIdFor,
        });
        return;

      // ADR-032 D4a. A Paddle checkout's transaction is made by one run, ever.
      case CHECKOUT_REQUESTED:
        if (event.aggregateType !== AGGREGATE_CHECKOUT) return;
        await startOnce('checkoutWorkflow', {
          input: checkoutInputSchema.parse({
            organizationId: event.organizationId,
            sessionId: event.aggregateId,
          }),
          workflowIdFor: checkoutWorkflowIdFor,
        });
        return;

      case PAYMENT_EVENT_RECEIVED:
        if (event.aggregateType !== AGGREGATE_PAYMENT_WEBHOOK_EVENT) return;
        await startOnce('paymentEventWorkflow', {
          input: paymentEventInputSchema.parse({
            organizationId: event.organizationId,
            paymentWebhookEventId: event.aggregateId,
          }),
          workflowIdFor: paymentEventWorkflowIdFor,
        });
        return;

      // Run again each time something moves it on. An open run covers it, and it reads what to do from the
      // row, so a repeat of this event does nothing that was not going to happen.
      case OFFBOARDING_REQUESTED:
      case OFFBOARDING_RESUMED: {
        if (event.aggregateType !== AGGREGATE_OFFBOARDING) return;
        const offboardingInput = offboardingInputSchema.parse({
          organizationId: event.organizationId,
          offboardingId: event.aggregateId,
        });
        try {
          await client.workflow.start('tenantOffboardingWorkflow', {
            args: [offboardingInput],
            taskQueue: PLATFORM_TASK_QUEUE,
            workflowId: offboardingWorkflowIdFor(offboardingInput),
            workflowIdReusePolicy: 'ALLOW_DUPLICATE',
          });
        } catch (error) {
          if (!(error instanceof WorkflowExecutionAlreadyStartedError)) throw error;
        }
        return;
      }

      case TENANT_SCHEDULES_ENDED:
        await endTenantSchedules(event.organizationId);
        return;

      // A person asked for one run, and one run happens, whatever the outbox delivers again (ADR-033 D6).
      case MEETING_DERIVATION_REQUESTED:
        if (event.aggregateType !== AGGREGATE_MEETING_DERIVATION) return;
        await startOnce('meetingDerivationWorkflow', {
          input: meetingDerivationInputSchema.parse({
            organizationId: event.organizationId,
            derivationRunId: event.aggregateId,
          }),
          workflowIdFor: meetingDerivationWorkflowIdFor,
        });
        return;

      case MEETING_IMPORT_REQUESTED:
        if (event.aggregateType !== AGGREGATE_MEETING_IMPORT) return;
        await startOnce('meetingImportWorkflow', {
          input: meetingImportInputSchema.parse({
            organizationId: event.organizationId,
            importRequestId: event.aggregateId,
          }),
          workflowIdFor: meetingImportWorkflowIdFor,
        });
        return;

      // M11B (ADR-034). One verification per version, one run per sandbox row, one install per request.
      // A finished one stays finished, so an event delivered again cannot run anything a second time.
      case SKILL_VERSION_UPLOADED:
        if (event.aggregateType !== AGGREGATE_SKILL_VERSION) return;
        await startOnce('skillVerificationWorkflow', {
          input: skillVerificationInputSchema.parse({
            organizationId: event.organizationId,
            skillVersionId: event.aggregateId,
          }),
          workflowIdFor: skillVerificationWorkflowIdFor,
        });
        return;

      case SANDBOX_RUN_REQUESTED:
        if (event.aggregateType !== AGGREGATE_SANDBOX_RUN) return;
        await startOnce('sandboxRunWorkflow', {
          input: sandboxRunInputSchema.parse({
            organizationId: event.organizationId,
            sandboxRunId: event.aggregateId,
          }),
          workflowIdFor: sandboxRunWorkflowIdFor,
        });
        return;

      // The row was marked first, and is rechecked before a start, so losing this race loses nothing.
      case SANDBOX_RUN_CANCEL_REQUESTED: {
        if (event.aggregateType !== AGGREGATE_SANDBOX_RUN) return;
        const runInput = sandboxRunInputSchema.parse({
          organizationId: event.organizationId,
          sandboxRunId: event.aggregateId,
        });
        try {
          await client.workflow.getHandle(sandboxRunWorkflowIdFor(runInput)).cancel();
        } catch (error) {
          if (!(error instanceof WorkflowNotFoundError)) throw error;
        }
        return;
      }

      case MARKETPLACE_INSTALL_REQUESTED:
        if (event.aggregateType !== AGGREGATE_MARKETPLACE_INSTALLATION) return;
        await startOnce('marketplaceInstallWorkflow', {
          input: marketplaceInstallInputSchema.parse({
            organizationId: event.organizationId,
            installationId: event.aggregateId,
          }),
          workflowIdFor: marketplaceInstallWorkflowIdFor,
        });
        return;

      // Cross-organization work (ADR-035 D3). No event like these exists unless someone turned it on,
      // and nothing runs but the workflows' code until the federation worker polls its queue.
      case FEDERATION_ITEM_PUBLISHED:
        if (event.aggregateType !== AGGREGATE_FEDERATION_ITEM) return;
        await startOnce('federationDeliveryWorkflow', {
          input: federationItemInputSchema.parse({
            organizationId: event.organizationId,
            itemId: event.aggregateId,
          }),
          workflowIdFor: federationDeliveryWorkflowIdFor,
        });
        return;

      case FEDERATION_ITEM_WITHDRAWN:
        if (event.aggregateType !== AGGREGATE_FEDERATION_ITEM) return;
        await startOnce('federationPurgeWorkflow', {
          input: federationItemInputSchema.parse({
            organizationId: event.organizationId,
            itemId: event.aggregateId,
          }),
          workflowIdFor: federationWithdrawalWorkflowIdFor,
        });
        return;

      case FEDERATION_GRANT_ACCEPTED:
        if (event.aggregateType !== AGGREGATE_FEDERATION_GRANT) return;
        await startOnce('federationGrantAcceptedWorkflow', {
          input: federationGrantAcceptedInputSchema.parse({
            organizationId: event.organizationId,
            grantId: event.aggregateId,
          }),
          workflowIdFor: federationGrantAcceptedWorkflowIdFor,
        });
        return;

      case FEDERATION_GRANT_ENDED:
        if (event.aggregateType !== AGGREGATE_FEDERATION_GRANT) return;
        await startOnce('federationPurgeWorkflow', {
          input: federationGrantEndedInputSchema.parse({
            organizationId: event.organizationId,
            grantId: event.aggregateId,
          }),
          workflowIdFor: federationPurgeWorkflowIdFor,
        });
        return;

      default:
        // Nothing consumes this event yet. It stays in domain_events for projections.
        return;
    }
  };

  const handle = (event: DispatchableEvent) =>
    withSpan(
      'dispatcher.deliver',
      { eventType: event.eventType, organizationId: event.organizationId },
      () => connection.withDeadline(Date.now() + CALL_DEADLINE_MS, () => deliver(event)),
    );

  let running = true;
  const stop = () => {
    running = false;
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);

  const beat = () => writeFileSync('/tmp/worker-alive', String(Date.now()));

  let reconciledOrganizations = 0;
  let organizationsToReconcile: string[] | undefined;
  /** Existing tenants get their original schedules back or moved off the common interval boundary. */
  const reconcileReminderSchedules = async () => {
    organizationsToReconcile ??= await listScheduleReconciliationTenants(db);
    for (const organizationId of organizationsToReconcile.slice(reconciledOrganizations)) {
      if (!running) return false;
      beat();
      await connection.withDeadline(Date.now() + CALL_DEADLINE_MS, () =>
        ensureReminderSchedules(organizationId, true),
      );
      // Resume after the last success on a temporary Temporal failure. Give the live outbox room
      // between tenants, including when Temporal can answer every reconciliation call immediately.
      reconciledOrganizations++;
      await sleep(100);
    }
    log.info('dispatcher.schedules_reconciled', { count: reconciledOrganizations });
    organizationsToReconcile = undefined;
    return true;
  };

  log.info('dispatcher.started');
  const scheduleReconciliation = createBackgroundReconciliation({
    run: reconcileReminderSchedules,
    retryMs: RECONCILE_RETRY_MS,
    onError: (error) => {
      log.warn('dispatcher.reconcile_failed', { errorCode: errorCode(error) });
    },
  });
  let nextBacklogCheckAt = Date.now() + LEDGER_BACKLOG_CHECK_MS;
  while (running) {
    beat();
    if (Date.now() >= nextBacklogCheckAt) {
      nextBacklogCheckAt = Date.now() + LEDGER_BACKLOG_CHECK_MS;
      await eventBacklog(db, TOMBSTONE_RECORDED).then(
        ({ queued, dead, oldestSeconds }) => {
          if (queued + dead > 0) {
            log.warn('tombstone_ledger.backlog', { count: queued + dead, oldestSeconds });
          }
        },
        (error: unknown) => {
          log.warn('tombstone_ledger.backlog_failed', { errorCode: errorCode(error) });
        },
      );
    }
    scheduleReconciliation.poll();
    try {
      writeLedgerEntry.startBatch();
      const result = await dispatchDueEvents(db, handle, {
        classify: classifyDeliveryError,
        needsOnlyTheStore,
        shouldStop: () => !running,
        onEvent: (error) => {
          beat();
          // A code is enough to tell an outage from a bad event, and it can quote nothing.
          if (error) log.warn('dispatcher.delivery_failed', { errorCode: errorCode(error) });
        },
      });
      if (result.failed || result.dead || result.deferred) {
        log.warn('dispatcher.delivery_problem', {
          count: result.failed + result.dead + result.deferred,
        });
      }
      if (result.handled === 0) await new Promise((done) => setTimeout(done, IDLE_MS));
    } catch (error) {
      log.error('dispatcher.poll_failed', { errorCode: errorCode(error) });
      await new Promise((done) => setTimeout(done, IDLE_MS * 4));
    }
  }
  await scheduleReconciliation.stop();
  await close();
  await connection.close();
  // Last, and losing the last spans is not a failed stop, so it says so and stops anyway.
  await tracing?.shutdown().catch((error: unknown) => {
    log.warn('dispatcher.tracing_shutdown_failed', { errorCode: errorCode(error) });
  });
  log.info('dispatcher.stopped');
}

main().catch((error: unknown) => {
  log.error('dispatcher.crashed', { errorCode: errorCode(error) });
  process.exit(1);
});
