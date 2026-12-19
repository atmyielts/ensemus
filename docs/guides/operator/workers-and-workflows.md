---
title: Workers and durable workflows
audience: operator
area: op-run
tickets: []
modes: [cloud, byom, sovereign]
status: written_untested
sources: [workers/workflow/src/main.ts, workers/workflow/src/redrive.ts, workers/workflow/src/ledger-backlog.ts, workers/workflow/src/healthcheck.ts, workers/workflow/src/migrate.ts, workers/workflow/src/dispatch-errors.ts, packages/database/src/dispatcher.ts, packages/workflows/src/workflows.ts, packages/workflows/src/constants.ts, packages/workflows/src/codec.ts, packages/workflows/src/activities.ts, infrastructure/containers/Dockerfile.worker, infrastructure/compose/temporal/setup-namespace.sh, tests/stack/platform.test.ts, tests/replay/replay.test.ts, docs/05-operations/05-container-deployment-runbook.md, workers/workflow/src/dispatcher.ts, workers/workflow/src/connector-worker.ts, packages/workflows/src/external-action-workflow.ts, packages/workflows/src/external-action-step.ts, packages/workflows/src/webhook-workflow.ts, packages/workflows/src/connector-sync-workflow.ts, infrastructure/compose/compose.yaml, workers/workflow/src/agent-main.ts, workers/workflow/src/knowledge-worker.ts, workers/workflow/src/mail-worker.ts, workers/workflow/src/alert-worker.ts, workers/workflow/src/federation-worker.ts, workers/workflow/src/sandbox-worker.ts, workers/workflow/src/worker-limits.ts, packages/workflows/src/agent-run.ts, packages/workflows/src/knowledge-ingest-workflow.ts, packages/workflows/src/knowledge-purge-workflow.ts, packages/workflows/src/knowledge-sweep-workflow.ts, packages/workflows/src/suite-upkeep-workflow.ts, infrastructure/compose/postgres/upgrade-roles.sh, infrastructure/compose/compose.sandbox.yaml, packages/workflows/src/automation-workflow.ts, packages/application/src/automation-pass.ts, workers/workflow/src/alerts/loop.ts]
tests: []
---

# Workers and durable workflows

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Work that outlives a web request runs in separate processes, under Temporal. This page says what each process does, what happens when one stops, and the commands you have.

In the commands below, `compose` is the helper from [Installing with Docker Compose](install-compose.md). Add `--profile connectors` if you run the connector services.

## What runs

| Service | What it runs | What it reaches | Starts with |
|---|---|---|---|
| `worker` | `dist/main.js`. Runs every workflow, and the Activities that only need PostgreSQL and the object store | PostgreSQL, Temporal, object store, and outside addresses if you turn on [webhooks to other systems](outbound-traffic.md) | Always |
| `agent-worker` | `dist/agent-main.js`. Runs model calls, tool steps, and the checks an assistant has to pass | PostgreSQL, Temporal, object store, and a model gateway if you added one | Always. It has no route to a model until you add one. See [local models](local-models.md) |
| `knowledge-worker` | `dist/knowledge-worker.js`. Reads uploaded and synced documents, makes them searchable, and removes what was made from them | PostgreSQL, Temporal, object store | Always |
| `dispatcher` | `dist/dispatcher.js`. Reads committed events and starts or signals workflows | PostgreSQL, Temporal, and the tombstone ledger prefix of the object store | Always |
| `connector-worker` | `dist/connector-worker.js`. Runs the Activities that hold a credential or read what strangers send | PostgreSQL, Temporal, the egress gateway | Only with the `connectors` profile. See [the connector worker](connector-worker.md) |
| `mail-worker` | `dist/mail-worker.js`. Sends queued email. It polls PostgreSQL, not Temporal | PostgreSQL, the mail gateway | Only with the `mail` profile |
| `alert-worker` | `dist/alert-worker.js`. Sends Telegram and browser alerts, and takes in the commands people send from Telegram. It polls PostgreSQL, not Temporal | PostgreSQL, the four alert gateways | Only with the `alerts` profile |
| `federation-worker` | `dist/federation-worker.js`. Moves what one organization shared to another | PostgreSQL, Temporal, object store | Only with the `federation` profile and `ENSEMUS_CROSS_ORG_ENABLED=true`. It stops without that setting |
| `sandbox-worker` | `dist/sandbox-worker.js`. Hands a skill's code to a runner you provide | PostgreSQL, Temporal, object store, the runner | Only with `compose.sandbox.yaml` and its `sandbox` profile |
| `provision-roles` | A shell script, once, and then it exits. Creates missing database roles, and sets the passwords of the worker logins from their secret files | PostgreSQL | Before `migrate`, on every `up` |
| `migrate` | `dist/migrate.js`, once, and then it exits | PostgreSQL, object store | Before the services above |

There are six task queues:

| Queue | Who polls it | What it carries | Activities at once, in one process |
|---|---|---|---|
| `ensemus-platform` | `worker` only | All workflow code, and Activities with no credential | 8 |
| `ensemus-connectors` | `connector-worker` only | Activities with no route except the gateway. They wait here if that worker is not running | 8, or `ENSEMUS_CONNECTOR_ACTIVITY_SLOTS` |
| `ensemus-agent` | `agent-worker` only | Model calls and tool steps, for assistants and for company knowledge | Not set, so the Temporal library's default |
| `ensemus-knowledge` | `knowledge-worker` only | Reading documents, and removing what was made from them | 2 |
| `ensemus-sandbox` | `sandbox-worker` only | Running a skill's code | 4 |
| `ensemus-federation` | `federation-worker` only | Moving shared items between organizations | Not set, the same default |

## How work reaches a worker

1. A person's action commits a row and an event, in one transaction, in PostgreSQL.
2. The dispatcher finds the event and starts or signals the workflow. It is the only path from committed business state to Temporal.
3. The worker runs the workflow. Business state stays in PostgreSQL. A workflow holds the order of steps, the waits and IDs.

The web tier cannot start, stop or read a workflow. It shares no network with Temporal, and `tests/stack/platform.test.ts` checks that it cannot reach it. Temporal's port is not published either: the proxy has the only published port in `compose.yaml`, and the stack includes no Temporal web interface.

Delivery is at least once, so a crash in the dispatcher repeats an action, and each action is safe to repeat. What crosses into Temporal is encrypted as well, with `TEMPORAL_CODEC_KEY`, so reading a history directly shows `binary/encrypted` payloads.

## The workflows

| Workflow | Started by | What it does |
|---|---|---|
| `workUnitWorkflow` | The event `work.execution_requested` | Takes a planned Work Unit through its steps, waits for an approval if one is needed, and verifies completion. A finished run may run again after an authorized retry. A live one may not |
| `tenantRemindersWorkflow` | A Temporal schedule for each organization, every 15 minutes | The tenant's upkeep: reminders, overdue approvals, unfinished byte deletions, stranded runs |
| `knowledgeSweepWorkflow` | The same kind of schedule | Brings in changed connector content, and finishes closures and deletions |
| `suiteUpkeepWorkflow` | The same kind of schedule, and a sign-in attempt that ended | Clears old Google and Microsoft sign-in attempts and reads |
| `tenantAutomationWorkflow` | A Temporal schedule for each organization, every minute | The small jobs people wait for: Telegram commands, rules, shared inbox sorting, retried runs, digests, and webhooks to other systems. They wait while the organization is read-only, suspended or leaving |
| `externalActionWorkflow` | The event for an approved action | Takes one action to sent, failed, unknown or cancelled. It never retries a send blindly. Its workflow ID can only ever run once |
| `webhookDeliveryWorkflow` | The event for a stored webhook | Gives one delivery a durable place to be verified, in the connector worker |
| `connectorSyncWorkflow` | A sync request, or a revoked connection | Runs passes of a connection's sync, with the cursor kept in PostgreSQL |
| `oauthExchangeWorkflow` | The end of a Google or Microsoft sign-in | Exchanges the code for tokens, once, in the connector worker |
| `agentRunWorkflow`, `modelProbeWorkflow`, `agentEvaluationWorkflow` | A requested assistant run, model check or assistant check | Model work, in the agent worker |
| `knowledgeIngestWorkflow`, `knowledgeModelJobWorkflow`, `knowledgeAnswerWorkflow` | A new document, a requested model job, a question | Company knowledge, in the knowledge and agent workers |
| `knowledgePurgeWorkflow`, `knowledgeRecordPurgeWorkflow` | A closed source or record | Removes what was made from it. It asks the agent worker first, and does not claim success without it |
| `simulationWorkflow`, `processRunWorkflow`, `objectMigrationWorkflow`, `clientOnboardingWorkflow` | A request for one of these | Process runs, their simulations, changes to record types, and client onboarding |
| `meetingDerivationWorkflow`, `meetingImportWorkflow` | A request from a meeting | Draft items from a meeting, and text brought in from a notes adapter |
| `organizationExportWorkflow`, `tenantOffboardingWorkflow` | A requested export, or an organization that is leaving | Builds the archive, or closes the organization down |
| `paymentWorkflow`, `checkoutWorkflow`, `paymentEventWorkflow`, `billingCycleWorkflow` | A payment, a checkout, a provider's callback, and a schedule made when a subscription starts | Billing |
| `retentionSweepWorkflow` | A schedule made when a retention rule is set | Applies the organization's retention rules |
| `skillVerificationWorkflow`, `sandboxRunWorkflow`, `marketplaceInstallWorkflow` | An uploaded skill, a requested run, an install | Skills |
| `federationGrantAcceptedWorkflow`, `federationDeliveryWorkflow`, `federationPurgeWorkflow` | Events between two organizations | Collaboration. The last two use the federation worker |
| `platformProbeWorkflow` | Nothing in the product | The smoke test for a deployment. It carries no business data |

The dispatcher creates four schedules for a tenant when the organization is created. Reminders, the knowledge sweep and suite upkeep run every 15 minutes. Automation runs every minute. It checks every tenant's schedules each time it starts. You should see `dispatcher.schedules_reconciled` with a `count` in its log, which counts organizations.

## What happens when something stops

| What stops | What you see | What happens to the work |
|---|---|---|
| `worker` | Plan runs stop moving. Telegram commands, rules and digests wait | Nothing is lost. Temporal holds the runs, and they carry on when it returns. A paused approval is still paused |
| `dispatcher` | New work does not start, and decisions do not wake their run | Events stay in the outbox and go out when it returns |
| Temporal | `dispatcher.delivery_failed` with an error code | Events wait, and an outage costs them no attempts. The web tier keeps working |
| PostgreSQL | `/api/health/ready` answers 503. Activities fail and retry | Work Activities retry through an outage shorter than a day. After that the run reports the failure honestly, and the work is marked failed |
| `connector-worker` | Actions stay in `sending` or `ready` | An action no worker picks up within an hour ends failed with `CONNECTOR_UNAVAILABLE`, which reached nobody. A delivery no worker verifies within 24 hours ends `NOT_PROCESSED_IN_TIME` |
| `agent-worker` | Assistant runs do not start | A run whose step no worker picks up within 5 minutes ends with `WORKER_UNAVAILABLE`. New documents can still be found by their words, and not by meaning. Deletions from company knowledge wait, and the closed source stays unreadable |
| `knowledge-worker` | New documents stay unprocessed | Reading a document waits in the queue, and carries on when it returns |
| `mail-worker`, `alert-worker` | Email or alerts do not arrive | They wait in PostgreSQL |

An event that is at fault itself goes `dead` after 12 attempts. One that keeps getting gRPC `UNKNOWN` or `INTERNAL` could be an outage or a bad event, so it gets 288 attempts, about a day, before it goes `dead` the same way.

## Commands

### See what is running

```sh
compose ps
compose logs --tail 50 worker dispatcher agent-worker knowledge-worker
```

**Success:** all four say `healthy`, and their logs hold `worker.started`, `dispatcher.started`, `agent_worker.started` and `knowledge_worker.started`. **Failure:** a container restarting, with `worker.crashed`, `dispatcher.crashed`, `agent_worker.crashed` or `knowledge_worker.crashed` and an `errorCode`.

Each process rewrites `/tmp/worker-alive` every 5 seconds, and its health check fails if the file is more than 30 seconds old, or 15 for `federation-worker`. So a crash cannot look healthy for long. A process that is alive but doing nothing useful can, so also look at the queue.

### See whether anyone is polling a queue

The stack's admin tools image holds the Temporal command line. It goes through the same internal address as the namespace job does:

```sh
compose run --rm --no-deps --entrypoint temporal \
  -e TEMPORAL_ADDRESS=passthrough:///temporal:7233 \
  temporal-namespace task-queue describe --task-queue ensemus-platform --namespace default
```

**Success:** a poller is listed, and the backlog is not growing between two runs. **Failure:** no pollers means the worker for that queue is not connected. The image is pinned by digest, so if a flag differs, read `temporal task-queue describe --help` from the same image.

To see what is open, which prints IDs, types and times and no content:

```sh
compose run --rm --no-deps --entrypoint temporal \
  -e TEMPORAL_ADDRESS=passthrough:///temporal:7233 \
  temporal-namespace workflow list --namespace default --query "ExecutionStatus='Running'" --limit 20
```

### See and put back dead events

This counts them, with no content:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select state, count(*) from platform.outbox_events group by 1"
```

Fix whatever killed them first, then put them back, for one organization or for all:

```sh
compose exec dispatcher node dist/redrive.js [organization-id]
```

**Success:** exit status 0, and an `outbox.redriven` log line with a `count`. **Failure:** `outbox.redrive_failed` with an `errorCode`, and exit status 1. Its database role cannot read event content, so it cannot print any.

### See deletions waiting for the ledger

```sh
compose run --rm --no-deps dispatcher node dist/ledger-backlog.js
```

It logs `queued`, `dead` and `oldestSeconds`. Normally the first two are zero. These are the deletions a restore could not put back. See [backup and restore](backup-and-restore.md).

## Upgrading

Workflow code is replayed from history, so a change to the order of its steps can break work already in flight. `pnpm test:replay` replays recorded histories against the current code, and it needs no server. A release with a failing replay should not ship. For the upgrade itself, see [upgrade](upgrade.md).

The namespace keeps a closed run's history for 72 hours, or for `ENSEMUS_TEMPORAL_RETENTION` if you set it. `temporal-namespace` applies the setting each time it runs, to a namespace that already exists too. So changing it and running `compose up` changes it for runs already there.

## When it refuses

- **`worker.crashed` or `dispatcher.crashed` with `errorCode` `ConfigError`, and the process exits.** A secret or setting is missing or empty. The log holds only the code, and not which one, so go through the secrets that service has in `compose.yaml`, and check that each file is mounted and not empty.
- **`Temporal codec key must be 32 bytes`.** `TEMPORAL_CODEC_KEY` is not a base64 value of 32 bytes. The dispatcher and every worker that polls Temporal have to hold the same one. This codec takes one key, so changing it while runs are open leaves them unable to read their own history.
- **`worker.probe_failed`.** The worker could not ask Temporal whether a run is open. It treats the answer as open, and asks again at the next sweep, so nobody's work is failed because of it.
- **`automation.failed`.** One of the jobs that run every minute failed for one organization. The log line has an `errorCode`, and `job` says which one. The other jobs still ran, and it is tried again.
- **`work.run_stranded` or `work.failed`.** The upkeep found work whose run has closed, and marked it. People see it on the work's page.
- **A second start of the same action.** The dispatcher treats "already started" as success. It does not start a second run, and that is what stops a redelivered event sending twice.

## What is not here yet

Only the connector worker has a setting for how much it does at once. The other limits are in the code. No load has been measured. See [scaling and load](scaling-and-load.md).
