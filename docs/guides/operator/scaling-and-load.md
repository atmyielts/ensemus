---
title: Scaling and load
audience: operator
area: op-run
tickets: [PLAT-17, OPS-01, SEC-12]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/compose/compose.yaml, infrastructure/compose/compose.test.yaml, infrastructure/compose/proxy/Caddyfile, packages/database/src/connection.ts, packages/database/src/dispatcher.ts, packages/database/src/auth.ts, packages/database/src/secrets.ts, packages/auth/src/index.ts, apps/web/src/server/tenant.ts, workers/workflow/src/main.ts, tests/stack/replicas.test.ts, docs/05-operations/04-cost-and-capacity.md, docs/05-operations/05-container-deployment-runbook.md, docs/05-operations/06-performance-and-load-plan.md, apps/web/src/lib/webhook-limiter.ts, packages/domain/src/webhook.ts, workers/workflow/src/egress-gateway.ts, docs/06-delivery/m8-slices.md, workers/workflow/src/worker-limits.ts, workers/workflow/src/connector-worker.ts, workers/workflow/src/knowledge-worker.ts, workers/workflow/src/agent-main.ts, workers/workflow/src/sandbox-worker.ts, packages/database/src/mailer.ts, packages/database/src/alerts.ts, infrastructure/autoscaling/README.md, infrastructure/autoscaling/hpa-plan.yaml, infrastructure/autoscaling/keda-plan.yaml, tests/load/README.md, tests/load/local.mjs, docs/06-delivery/evidence/M2-measurements.json, apps/web/src/app/o/[organizationId]/assistants/value/page.tsx, apps/web/src/server/rule-hook-ingress.ts, apps/web/src/server/inbox-intake.ts, packages/workflows/src/automation-workflow.ts]
tests: []
---

# Scaling and load

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**No capacity has been measured.** No load test has run. There is no number for how many people, tenants, runs or requests a stack can carry, and this page gives none. One early record, `docs/06-delivery/evidence/M2-measurements.json`, timed small reads and event delivery on one developer machine, and says itself not to read them as capacity. A load harness (`OPS-01`) is in `tests/load`, and no run of it is recorded. Plans for automatic scaling (`PLAT-17`) are in `infrastructure/autoscaling`. They are templates with no targets or limits filled in, and nothing can apply them as they are. The numbers below are limits set in the code or in `compose.yaml`, which were chosen as starting values. None of them is a measured capacity.

In the commands below, `compose` is the helper from [Installing with Docker Compose](install-compose.md).

## The limits that exist

| What | Where it is set | Value |
|---|---|---|
| Memory for `web` | `compose.yaml` | 1G |
| Memory for `worker` | `compose.yaml` | 2G |
| Memory for `agent-worker`, `knowledge-worker` | `compose.yaml` | 2G, 1G |
| Memory for `dispatcher` | `compose.yaml` | 512M |
| Memory for `temporal` | `ENSEMUS_TEMPORAL_MEMORY_LIMIT` | 1024M, with `ENSEMUS_TEMPORAL_GO_MEMORY_LIMIT` at 512MiB inside it |
| Memory for `connector-worker`, and for each gateway | `compose.yaml`, with the profile | 1G, 128M |
| Memory for `mail-worker`, `alert-worker`, `federation-worker` | `compose.yaml`, with the profile | 256M, 256M, 512M |
| Memory for `postgres`, `objects`, `proxy` | Not set | What the host has |
| Memory Valkey may fill | `compose.yaml` | 256mb |
| Connections PostgreSQL accepts | `compose.yaml` | 200 |
| Database connections per process, by default | `packages/database/src/connection.ts` | 10 |
| Database connections for the dispatcher, sign-in, and secrets | Their own files | 2, 5, 3 |
| Database connections for `worker` | `workers/workflow/src/worker-limits.ts` | 12 |
| Database connections for `connector-worker` | The same | Its Activities at once, and 2 more. So 10 by default |
| Database connections for `mail-worker`, `alert-worker` | Their own files | 4, 2 |
| More database connections in `web`, for incoming webhooks, payment callbacks, rule addresses and shared inbox addresses | Their own files in `apps/web/src/server` | 2 each, opened at first use |
| Sign-in attempts | `packages/auth/src/index.ts` | 10 a minute for each client address |
| Sign-up attempts | `packages/auth/src/index.ts` | 5 a minute for each client address |
| Other authentication routes | `packages/auth/src/index.ts` | 100 a minute for each client address |
| Webhook calls with a token nobody issued | The webhook limiter | 300 a minute from one address |
| Webhook calls on one replica | The webhook limiter | 3000 a minute, and 32 at once |
| Calls to rule addresses, and to shared inbox addresses | The same limiter, counted apart for each kind | The same two limits |
| Client portal pages and API key requests | Not set | No limit of their own |
| Connections through the gateway | The gateway | Refused above 64 sockets, which is 32 connections |
| Activities at once in `worker` | `workers/workflow/src/worker-limits.ts` | 8 |
| Activities at once in `connector-worker` | `ENSEMUS_CONNECTOR_ACTIVITY_SLOTS` | 8, and you can set 1 to 32 |
| Activities at once in `knowledge-worker`, `sandbox-worker` | Their own files | 2, 4 |
| Activities at once in `agent-worker`, `federation-worker` | Not set | The Temporal library's own default |

To change a memory limit, you change the file. Only Temporal's is read from the environment.

## Scaling the web tier

**`compose up --scale web=2` does not work on the shipped file.** `web` has a fixed address, so the second container asks for the address the first holds, and fails to start. To add a replica:

1. Define it as a service of its own, with its own address on the `edge` network.
2. Pin its name in the `proxy` service's `extra_hosts`.
3. Add it to the upstreams in `proxy/Caddyfile`. The shipped file knows one upstream, so a replica you add gets no traffic until you change it.

`web-2` in `compose.test.yaml` is a working example of the service and its pin, for tests only.

**What replicas share is PostgreSQL.** Valkey runs in the stack, and no code connects to it. Sign-in limits are stored in the database, so they hold across replicas. The webhook limiter is in memory, so each replica has its own.

**Revoked access holds across replicas (`SEC-12`).** Who someone is in a tenant is read from PostgreSQL on each request, and kept for that one request only. No replica has a cache of permissions that could go stale. `tests/stack/replicas.test.ts` checks this by asking the replica that did not make the change. That test needs a running stack, and it was not run for this page.

## Scaling workers

Nothing in `compose.yaml` fixes the address of `worker`, `agent-worker`, `knowledge-worker` or `dispatcher`, so Compose should accept `--scale` for them. **No test runs more than one of any of them, so this has not been shown.**

- **More `worker` containers** poll the same queue, and Temporal shares tasks between them. The same goes for `agent-worker` and `knowledge-worker`, each on its own queue. Every container brings its own database connections.
- **More `dispatcher` containers** claim events with row locks that skip what another has claimed. The stack ships with one. Check a backlog here against a Temporal or store outage first, because more dispatchers do not help with those.
- **`connector-worker`** has one job, which is holding credentials. Each send opens one connection through the gateway. `ENSEMUS_CONNECTOR_ACTIVITY_SLOTS` raises how much one does at once.

Each organization adds one short workflow run every minute, even when it has nothing to do. So the load on `worker`, and the history Temporal keeps, grow with the number of organizations.

A worker's work and the web's load are in separate containers, so a busy worker takes no web process's memory. They do share PostgreSQL, and that shared pressure has not been measured.

## What overload looks like

| What you see | What it means | What to do |
|---|---|---|
| People get a refusal at sign-in, all at once | Behind your own proxy, everyone may share one address, and so one allowance | Set `ENSEMUS_TRUSTED_PROXIES`, as in [configuration](configuration.md) |
| A webhook sender gets 429 | A limit was reached. It is told to come back later, and retries | Check who is calling. See [the connector worker](connector-worker.md) |
| `egress_gateway.at_capacity` | The gateway refused a connection | Look for a stalled relay before raising anything |
| `health.not_ready` | `web` could not reach PostgreSQL | See [incident runbooks](incidents.md) |
| A task queue's backlog keeps growing | Its workers are behind or absent | See [workers and workflows](workers-and-workflows.md) |
| A container restarts and its log stops mid-work | It may be the memory limit. `docker inspect` says whether it was killed for memory | Raise the limit in the file, and write down what you changed and why |

Raising a limit moves a problem as often as it solves one. More web replicas with the default pool means more connections to the same PostgreSQL.

## What cannot be said yet

- **Whether an agent burst starves ordinary reads.** That is what `PLAT-17` asks. `agent-worker` runs in its own container with its own queue and database login, so it takes no web memory. It shares PostgreSQL, the object store and Temporal with everything else, it has no limit of its own on Activities at once, and no measurement has been made.
- **How big a host you need.** The planning documents name company sizes as test personas, and they are not capacity tiers. Do not quote them as what a stack can do.
- **What it costs per verified outcome.** Each assistant run records what its model calls cost, and the page `What assistants did` adds them up by month. Nothing divides that by verified outcomes.

If you run your own load test, `tests/load/README.md` says how to use the harness. `pnpm load:local` seeds a stack on this machine and measures it, and refuses any other address. It creates accounts and a file of sign-in cookies, so use it only on a test stack. Write down the release, the hardware, the data and the traffic, and say the result holds for those. Use generated accounts, and never real credentials. Do not point one at a deployment you do not own.
