---
title: Dashboards, alerts and logs
audience: operator
area: op-run
tickets: [OPS-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [packages/telemetry/src/index.ts, packages/telemetry/src/console-guard.ts, packages/workflows/src/safe-logger.ts, packages/workflows/src/activities.ts, packages/database/src/dispatcher.ts, apps/web/src/app/api/health/live/route.ts, apps/web/src/app/api/health/ready/route.ts, apps/web/src/instrumentation.ts, apps/web/healthcheck.mjs, apps/web/src/server/runtime.ts, workers/workflow/src/main.ts, workers/workflow/src/healthcheck.ts, workers/workflow/src/reapply-command.ts, infrastructure/containers/Dockerfile.web, infrastructure/containers/Dockerfile.worker, infrastructure/compose/compose.yaml, docs/05-operations/01-slos-and-reliability.md, workers/workflow/src/dispatcher.ts, workers/workflow/src/connector-worker.ts, workers/workflow/src/egress-gateway.ts, docs/06-delivery/m8-slices.md, packages/telemetry/src/otel.ts, packages/telemetry/src/metrics.ts, packages/telemetry/src/tracing.ts, packages/telemetry/src/span-redaction.ts, packages/telemetry/src/client-address-watch.ts, packages/config/src/index.ts, workers/workflow/src/activity-tracing.ts, workers/workflow/src/agent-main.ts, workers/workflow/src/knowledge-worker.ts, workers/workflow/src/mail-worker.ts, workers/workflow/src/alert-worker.ts, workers/workflow/src/federation-worker.ts, workers/workflow/src/sandbox-worker.ts, infrastructure/observability/alerts.yaml, infrastructure/observability/service-dashboard.json, infrastructure/compose/postgres/backup/base-backup.sh, apps/web/src/server/client-address.ts, apps/web/src/app/status/page.tsx, workers/workflow/src/ops-erase.ts, apps/web/src/server/rule-hook-ingress.ts, apps/web/src/server/inbox-intake.ts]
tests: []
---

# Dashboards, alerts and logs

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**What works out of the box is structured logs, health checks and a few queries.** Traces and one metric can go to a collector of your own, and that is off until you name one. There are alert rules and a dashboard as portable files, and nothing loads them. Nothing pages anyone. So nobody is told when something goes wrong unless you set that up from what is below. The monitoring product is the owner's decision.

This page sets no target and no threshold, because none has been measured or agreed. No service level is stated here. <!-- not-a-claim -->

In the commands below, `compose` is the helper from [Installing with Docker Compose](install-compose.md).

## Logs

Every Ensemus process writes one JSON object per line to standard output. Nothing sends them anywhere, and there is no hosted telemetry. The backup scripts in `compose.backup.yaml` write JSON lines of their own, with no `ts` or `level`.

```sh
compose logs --tail 200 web worker dispatcher agent-worker knowledge-worker
compose logs --since 10m dispatcher
```

A line looks like this:

```json
{"ts":"2026-01-01T00:00:00.000Z","level":"warn","service":"dispatcher","event":"dispatcher.delivery_failed","errorCode":"ECONNREFUSED"}
```

**What a log line can hold.** The fields are an allowlist in `packages/telemetry/src/index.ts`: identifiers, counts and codes. Anything else is dropped, and the line says how many fields were, as `droppedFields`. A value in a safe field has to be short and machine-shaped, so free text is refused there too. An error is reduced to its code, and its message is never logged, because database and provider errors can quote what they were given.

**So you will not find content in a log,** such as a work title, a file name or a person's address. That is why a line tells you what kind of thing broke, and a person then looks at the row. `organizationId` and `userId` can appear, so treat your log store as holding identifiers.

A line with a non-zero `droppedFields` means code tried to log something the allowlist does not hold. That is worth a report, and it is not itself an incident. `alert_worker.started` always has 2 and `automation.failed` always has 1, which are known faults.

**Log rotation.** `compose.yaml` sets none, so the Docker daemon's own settings apply. Set rotation there, or the logs can fill the disk.

## Events worth knowing

| Event | Service | What it means |
|---|---|---|
| `worker.started`, `dispatcher.started`, `agent_worker.started`, `knowledge_worker.started`, `connector_worker.started`, `mail_worker.started`, `alert_worker.started`, `federation_worker.started`, `sandbox_worker.started`, `egress_gateway.started` | Each | The process came up |
| `worker.crashed`, `dispatcher.crashed`, `agent_worker.crashed`, `knowledge_worker.crashed`, `connector_worker.crashed`, `mail_worker.crashed`, `alert_worker.crashed`, `federation_worker.crashed`, `sandbox_worker.crashed`, `egress_gateway.crashed` | Each | It stopped, with an `errorCode`, and Docker restarts it |
| `migrate.done`, `migrate.failed` | `migrate` | The job that applies migrations. If it failed, the services that wait for it do not start |
| `deployment_profile.applied` | `migrate` | The tenancy settings were written to the database |
| `proxy.client_addresses_look_shared` | `web` | At least 5 signed-in people came from one private address within 10 minutes. Your own proxy may be missing from `ENSEMUS_TRUSTED_PROXIES`. See [configuration](configuration.md) |
| `health.not_ready` | `web` | The readiness check could not reach PostgreSQL |
| `dispatcher.delivery_failed` | `dispatcher` | One event could not be delivered, with a code |
| `dispatcher.delivery_problem` | `dispatcher` | A batch had failures, deferrals or dead events, with a `count` |
| `dispatcher.poll_failed` | `dispatcher` | It could not read the outbox |
| `dispatcher.reconcile_failed` | `dispatcher` | It could not check the reminder schedules, and tries again |
| `tombstone_ledger.backlog` | `dispatcher` | Deletions are waiting for the ledger. It repeats each minute while any are |
| `tombstone_ledger.backlog_failed` | `dispatcher` | It could not count them |
| `tombstone_ledger.entry_unconfirmed`, `tombstone_ledger.entry_failed` | Re-apply command | See [after a restore](after-a-restore.md) |
| `restore_gate.closed` | `web` | A tenant is refused because its database is behind the ledger. With no restore behind it, treat it as in [incident runbooks](incidents.md) |
| `restore_gate.check_failed` | `web` | The gate could not ask the object store |
| `blobs.purge_failed` | `worker` | Byte deletions the store refused. They are tried again later |
| `work.failed`, `work.run_stranded` | `worker` | Work failed, or its run closed under it |
| `reminders.failed` | `worker` | One tenant's reminders could not be raised |
| `automation.failed` | `worker` | One of the jobs that run every minute failed for one tenant. It is tried again |
| `rules.hook_failed`, `inbox.intake_failed` | `web` | A call to a rule's address, or mail for a shared inbox, could not be stored. The sender got a 503 |
| `audit.refusal_failed` | `web` | A refusal could not be recorded. The refusal itself still held |
| `auth.error`, `auth.warning` | `web` | The sign-in library reported a problem, by code |
| `egress_gateway.target_unreachable`, `egress_gateway.at_capacity` | Every gateway | See [the connector worker](connector-worker.md) |
| `egress_gateway.no_target` | Every gateway | Its target setting is empty or wrong, and it exits |
| `egress_gateway.idle_closed` | Every gateway | A connection carried nothing for too long, and was closed |
| `mail_worker.pass_failed`, `alert_worker.pass_failed` | `mail-worker`, `alert-worker` | One round could not finish, with an `errorCode`. The next one tries again |
| `connector_worker.mail_id_domain_missing` | `connector-worker` | It has no domain for the Message-ID of mail sent through Google or Microsoft |
| `federation_worker.not_enabled` | `federation-worker` | `ENSEMUS_CROSS_ORG_ENABLED` is not `true`, so it stopped |
| `federation_worker.files_not_scanned` | `federation-worker` | No malware scanner is set |
| `worker.tracing_shutdown_failed`, `dispatcher.tracing_shutdown_failed` | `worker`, `dispatcher` | The last traces may not have reached your collector |
| `temporal.<component>` | Workers | The Temporal library, with a code. Its own messages are not kept |

## Health checks

| Check | What it says | How to read it |
|---|---|---|
| `/api/health/live` | The web process is answering | `{"status":"ok"}` |
| `/api/health/ready` | The web process can reach PostgreSQL | `{"status":"ready"}`, or 503 and `{"status":"not_ready"}` |
| The worker image's health check | `/tmp/worker-alive` was written in the last 30 seconds, or 15 for `federation-worker` | `healthy` in `compose ps` |
| PostgreSQL, Valkey, object store, Temporal | Each has a check in `compose.yaml` | `healthy` in `compose ps` |

Both web routes need no sign-in, so they name no dependency or version. The container's own check uses `/api/health/ready`. So a database outage marks `web` unhealthy, even though the process is fine.

```sh
compose ps
curl -k https://localhost:8443/api/health/ready
```

`-k` is only for this local check, because the certificate comes from the proxy's own authority. A health check here shows a process is alive. It does not show that work is moving: Temporal's check only looks for a listening port.

## Traces and metrics

`web`, `worker` and `dispatcher` can send OpenTelemetry data to a collector you run. No other service can. It is off until you set `ENSEMUS_OTEL_ENDPOINT`, and with it off the exporter is not even loaded. The settings are in [configuration](configuration.md).

```sh
ENSEMUS_OTEL_ENDPOINT=http://collector.example.invalid:4318
```

Each process adds `/v1/traces` and `/v1/metrics` to that address, and sends over plain OTLP/HTTP. No service for a collector is in the stack, so the three containers need a route to yours. There is no setting for a credential, and an address that holds one stops the process.

**What is sent:**

- **Traces.** A span for each web request, for each event the dispatcher delivers, and for each Activity `worker` runs. A span holds the same allowlist of fields as a log line, and a request's route pattern instead of its path.
- **One metric,** `ensemus.web.request.duration`, by method, status class and route pattern.

The code defines five more metrics: how long Activities ran, how long they waited, dead outbox events, payments with an unknown outcome, and payment events nobody matched. Nothing records them yet, so do not build an alert on one.

Traces do not join up across Temporal. Match what `web`, `dispatcher` and `worker` did by the IDs on their spans.

## Alert rules and a dashboard as files

`infrastructure/observability/alerts.yaml` and `service-dashboard.json` describe alerts and panels in a form that belongs to no product. Nothing in the stack reads them. Someone has to turn them into rules for the system you chose.

Each one says where its data comes from, and whether that is available. The ones marked `available: true` read a log event: `erasure.checked`, `erasure.pending`, `restore_gate.closed`, `tombstone_ledger.backlog` and `dispatcher.delivery_problem`. The two `erasure` events come from the erase command, not from a service. The rest are marked `available: false`, and have no source yet. The numbers in them are starting points to review, not measured thresholds.

## Queries for what logs cannot say

Each prints counts and IDs, with no content. They use the database superuser, so run them from the host, and do not hand them to anyone as a report without looking first.

Events that are stuck or dead:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select state, count(*), min(next_attempt_at) from platform.outbox_events group by 1"
```

Deletions not yet in the ledger:

```sh
compose run --rm --no-deps dispatcher node dist/ledger-backlog.js
```

Whether a queue has a worker and a backlog is in [workers and workflows](workers-and-workflows.md). The `unknown` queue and webhook deliveries are in [the connector worker](connector-worker.md).

## What to watch, if you set up your own

These are the signals the code gives you. How much of each is too much has not been measured, so the numbers are yours to set from your own baseline.

- A service restarting, or `*.crashed` at all.
- `health.not_ready` for longer than a blip.
- `dead` in `platform.outbox_events` above zero.
- `queued` from `ledger-backlog.js` that keeps growing, or `oldestSeconds` that keeps rising.
- `restore_gate.closed` when nobody is restoring anything.
- Actions in `unknown`, and how old the oldest is. Nothing tells an operator about these.
- `egress_gateway.target_unreachable`, which is the relay and not Ensemus.
- A queue with no pollers.

## When it refuses

- **A line's field is missing.** It was not on the allowlist, or its value was not machine-shaped. It is dropped by design, and adding a field is a code change someone reviews.
- **`invalid_event_name`.** An event name held something other than safe characters, so it was replaced.
- **`/api/health/ready` says only `not_ready`.** It will not say why, because anyone can call it. The reason is in the `web` log, as `health.not_ready` with an `errorCode`.
- **No line for one tenant's content problem.** Content never reaches a log, so go to the row, with the IDs from the log.

## What else there is, and what is not built

- **A status page** is at `/status`, with no sign-in. It shows only incidents you publish with a command. It measures nothing. See [incident runbooks](incidents.md).
- **Usage and cost** are shown to each organization, on its own pages for assistants and budgets. There is no view across organizations for an operator.
- **Trace IDs are not written to logs.** `requestId` in an API error is how a person can quote one call to you, and logs are matched by IDs and time.
- **Nothing sends an alert to an operator.** `alert-worker` sends people their own notifications, and nothing about the health of the stack.
