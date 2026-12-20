---
title: Incident runbooks
audience: operator
area: op-run
tickets: [OPS-06, OPS-23]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [docs/05-operations/01-slos-and-reliability.md, docs/05-operations/02-deployment-and-recovery.md, docs/05-operations/05-container-deployment-runbook.md, workers/workflow/src/redrive.ts, workers/workflow/src/ledger-backlog.ts, workers/workflow/src/reapply-command.ts, workers/workflow/src/dispatch-errors.ts, packages/database/src/dispatcher.ts, packages/workflows/src/codec.ts, packages/workflows/src/workflows.ts, packages/secrets/src/broker.ts, packages/auth/src/index.ts, apps/web/src/server/runtime.ts, apps/web/src/server/tenant.ts, infrastructure/compose/compose.yaml, infrastructure/compose/temporal/setup-namespace.sh, workers/workflow/src/connector-worker.ts, workers/workflow/src/egress-gateway.ts, packages/workflows/src/external-action-step.ts, workers/workflow/src/ops-incident.ts, packages/application/src/saas/operator-incidents.ts, packages/application/src/saas/status.ts, apps/web/src/app/status/page.tsx, workers/workflow/src/halt-global.ts, workers/workflow/src/kill-switch.ts, packages/database/src/halt-operator.ts, packages/domain/src/ai.ts, infrastructure/compose/compose.models.yaml, infrastructure/compose/postgres/provision.sql, packages/workflows/src/agent-activities.ts, workers/workflow/src/agent-composition.ts, workers/workflow/src/restore-reconcile-command.ts, packages/application/src/run-retries.ts, workers/workflow/src/webhook-sender.ts]
tests: []
---

# Incident runbooks

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

These are the steps the code supports today. **No drill has been run from them.** This page makes no statement about response times, who is on call, or how long anything takes. Those are the owner's to decide, and no service level is stated here. <!-- not-a-claim -->

There are commands to record an incident and publish it on a status page. They need some setting up, so do it before you need them. See [Telling people](#telling-people).

In the commands below, `compose` is the helper from [Installing with Docker Compose](install-compose.md):

```sh
compose() { docker compose --env-file .local/ensemus.env -f infrastructure/compose/compose.yaml "$@"; }
```

A command does not see an optional service unless its profile is on. So add `--profile connectors`, `--profile mail` or `--profile alerts` for the ones you run, or name them in `COMPOSE_PROFILES`.

## First five things

1. See what is up: `compose ps`.
2. Read what stopped: `compose logs --since 15m web worker dispatcher agent-worker knowledge-worker`. Logs hold codes and IDs, and no content. See [observability](observability.md) for what each event means.
3. Ask whether the web tier can reach its database: `curl -k https://localhost:8443/api/health/ready`.
4. **If you do not trust what is being sent, stop the connector worker now.** It is reversible, and it stops everything that goes through a customer's connection: `compose stop connector-worker`. A send under way when it stops may have gone, and that action ends `unknown`, for a person to resolve. An action no worker picks up within an hour ends failed, having reached nobody. Four more services reach outside: `mail-worker` sends account and notification email, `alert-worker` sends phone and browser alerts and Telegram replies, `agent-worker` calls AI models, and `worker` sends webhooks to other systems if you turned those on. To stop assistants everywhere, use the [stop switch](#stop-every-assistant).
5. Write down the time, and what you did. Keep what you take from logs out of public places, because it holds IDs.

## Stop every assistant

This stops all assistant work and AI model calls, in every organization, or for one model provider. It needs only PostgreSQL:

```sh
compose run --rm --no-deps -T migrate node dist/halt-global.js engage global INCIDENT
```

For one provider, use `engage provider` and its kind instead of `engage global`, such as `engage provider openai_hosted INCIDENT`. Run the command with no words after it to see every kind. `INCIDENT` is a reason of your own, in capitals, digits and underscores.

**Success:** it prints the switch's ID and nothing else, with exit status 0. Keep it. To see what is in force, and to lift it:

```sh
compose run --rm --no-deps -T migrate node dist/halt-global.js list
compose run --rm --no-deps -T migrate node dist/halt-global.js release SWITCH_ID
```

`list` prints nothing when no switch of yours is in force.

- **What stops:** each model call and each step an assistant takes asks first, and a call already under way is cut off. A waiting run can take about half a minute to notice. Actions an assistant proposed are not sent, even when a person approved them.
- **What does not stop:** people's own work, and actions people asked for themselves. Stop `connector-worker` for those. Rules people set up, and webhooks to other systems, go on too. Those run in `worker`.
- **What it costs:** a run that was under way ends as stopped. Releasing the switch does not start it again, so people start those runs again themselves.
- **Organizations can see it and cannot lift it.** Its row in the database is the only record, with your reason and the times. No audit log has it.

| What you see | Exit status | What it means |
|---|---|---|
| `Usage:` | 2 | A word is wrong or missing. Nothing changed |
| `halt_global.failed` with `OPERATOR_SWITCH_NOT_FOUND` | 1 | No switch of yours has that ID. Releasing one that is already lifted prints its ID again, as if it worked |
| `halt_global.failed` with another code | 1 | PostgreSQL could not be reached. **If you were engaging a switch, nothing has stopped.** Run `compose stop agent-worker` |

## PostgreSQL down or under pressure

**You will see:** `/api/health/ready` answering 503, `health.not_ready`, `web` unhealthy, `dispatcher.poll_failed`.

```sh
compose ps postgres
compose logs --tail 50 postgres
compose exec postgres pg_isready -h 127.0.0.1 -U postgres -d ensemus
compose exec postgres psql -U postgres -d ensemus -c \
  "select usename, state, count(*) from pg_stat_activity group by 1, 2 order by 3 desc"
compose exec postgres psql -U postgres -d ensemus -c \
  "select pid, usename, state, now() - xact_start as open_for from pg_stat_activity
   where xact_start is not null order by xact_start limit 10"
```

Those two show roles and states. They leave out the query text on purpose, because a query can hold customer data.

- **Reversible step:** stop what adds load, starting with `worker`, with `compose stop worker`. Temporal holds its runs, and nothing is lost. The web tier stays up.
- **Fallback:** if the database cannot be saved, see [backup and restore](backup-and-restore.md). Do not start a restore without reading it, because the order matters.
- **What waits:** work Activities retry through an outage shorter than a day. Past that, runs report failure honestly.
- **Afterwards:** `/api/health/ready` says `ready`, and no `dead` events are left, as below.

## Temporal down, or a backlog

**You will see:** `dispatcher.delivery_failed` with an outage code, plans not moving, while people can still use pages.

```sh
compose ps temporal
compose logs --tail 50 temporal
compose run --rm --no-deps --entrypoint temporal -e TEMPORAL_ADDRESS=passthrough:///temporal:7233 \
  temporal-namespace operator cluster health
compose run --rm --no-deps --entrypoint temporal -e TEMPORAL_ADDRESS=passthrough:///temporal:7233 \
  temporal-namespace task-queue describe --task-queue ensemus-platform --namespace default
```

- **No pollers:** the worker for that queue is down. `compose up -d worker`. Each worker has its own queue, so ask about the others the same way: `ensemus-agent` is `agent-worker`, `ensemus-knowledge` is `knowledge-worker`, and `ensemus-connectors` is `connector-worker`.
- **Temporal itself is down:** `compose up -d temporal`. Events wait and lose no attempts, and they go out when it returns. Do nothing to the outbox.
- **Fallback:** ordinary reading and editing keep working. Do not delete Temporal's data to make it start: paused approvals live in those runs.
- **Afterwards:** events are moving, and a plan run moves when you open one.

## Dead events in the outbox

**You will see:** `dispatcher.delivery_problem`, and a `dead` row here:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select state, count(*) from platform.outbox_events group by 1"
```

An event goes dead when it is at fault itself, or after about a day of gRPC `UNKNOWN` or `INTERNAL`. Work out why from the `errorCode` values first. Then put them back:

```sh
compose exec dispatcher node dist/redrive.js [organization-id]
```

**Success:** `outbox.redriven` with a `count`, and the dead count goes to zero and stays there. If it comes back, the cause is still there, so stop redriving.

## Object store down

**You will see:** uploads and downloads failing, `tombstone_ledger.backlog` growing, `restore_gate.check_failed`, `blobs.purge_failed`.

```sh
compose ps objects
compose logs --tail 50 objects
compose run --rm --no-deps dispatcher node dist/ledger-backlog.js
```

- **What waits:** deletions wait for the ledger, and lose no attempts. Byte deletions are tried again, and wait longer each time.
- **The risk:** a deletion not yet in the ledger is one a restore could not put back. So do not restore a database during this if you can avoid it.
- **Afterwards:** `queued` and `dead` go to zero.

## A tenant refused with no restore behind it

**You will see:** `restore_gate.closed` with an `organizationId`, a page saying the organization is being restored, and the API answering 503 `RESTORE_PENDING`.

If nobody restored anything, this is what a forged ledger entry looks like from outside. **Do not confirm the entry, because that destroys a live file.** Look first, with `compose run --rm --no-deps worker node dist/reapply-ledger.js --report`. It changes nothing. It names the entries that wait for a person, and the ones it would apply without asking, such as a meeting's or a comment's. **Never leave out `--report` to look,** because without it the command acts. Then follow "The other command" in [after a restore](after-a-restore.md) for `--quarantine`. Then treat `objects_ledger_*` as stolen, as below, and tell whoever owns security at your site.

## Mail relay unreachable, or many `unknown` actions

**You will see:** `egress_gateway.target_unreachable`, and actions failing or going `unknown`. This one is the relay and not Ensemus, so say so when you tell people.

- Stop the worker if you want nothing further attempted: `compose stop connector-worker`.
- Check the relay, and the route to it.
- Do not change an `unknown` action's row by hand. People resolve those on the page, from the relay's log. See [the connector worker](connector-worker.md).

**Afterwards:** check that each `unknown` action has someone looking at it, because nothing tells an operator.

## Webhook poison events and rate storms

The delivery row says what happened, and the table in [the connector worker](connector-worker.md) says what to do. A poison event ends as `MALFORMED_PAYLOAD`, and is not retried, so it cannot loop. For a leaked endpoint address, make a new endpoint, move the sender, and disable the old one. No page disables one, and [the connector worker](connector-worker.md) says how.

Other secret addresses work without sign-in too: client portal links, rule addresses and shared inbox addresses. API keys work the same way. If one leaks, people in that organization revoke, pause or remove it themselves, and make a new one.

For sign-in refusals across everyone, the usual cause is your own proxy in front, with `ENSEMUS_TRUSTED_PROXIES` empty, so that everyone shares one allowance. See [configuration](configuration.md). The allowance for signing in and signing up clears within a minute. Asking for a password reset takes up to an hour, and asking for a confirmation email up to five minutes.

## Sign-in broken by identity settings

**You will see:** `auth.error`, `auth.warning`, `auth.callback_failed` or `auth.saml_start_failed` with a code, and people unable to sign in with their company account.

- **If it is one organization,** it is likely to be its own SAML connection. An owner or admin looks at it under **Company sign-in**. If they changed its settings, the connection is off until you check it again and they turn it back on. See [identity providers](identity-providers.md). Owners keep their own way in.
- **If you connected a provider for the whole deployment,** check `ENSEMUS_OIDC_DISCOVERY_URL`, the client ID and the client secret against [identity providers](identity-providers.md). `ENSEMUS_PUBLIC_URL` has to be what people use, with no trailing slash.
- A missing client ID or secret is a config error, which shows in the log as `ConfigError`, without saying which.
- **Fallback:** if the provider is the problem, a setup code makes a local account: `compose run --rm --no-deps migrate node dist/setup-token.js`. It creates an account and gives no access to any organization by itself.

## A credential you think is stolen

Only the sealing key has a command that moves what it protects to a new key, and none of these steps have been exercised. Work out what it reaches first. This is what `compose.yaml` gives each service. The optional Compose files give a few of these to more services, and [secrets](secrets.md) lists them:

| Secret | Held by | What it opens |
|---|---|---|
| `db_app_url` | `web` | Tenant data, one tenant at a time, as the application role |
| `db_worker_url`, `db_connector_url`, `db_knowledge_url` | `worker`, `connector-worker` and `knowledge-worker`, one each. `federation-worker` and `restore-reconcile` use the first too | The same reach as `db_app_url`. The first also reads the sealed signing secrets of webhooks to other systems, which need the private sealing key to open |
| `db_agent_url` | `agent-worker`, `restore-reconcile` | The same, and what assistants were sent and answered |
| `db_auth_url` | `web`, `auth-restore` | Identity tables |
| `db_mailer_url` | `mail-worker`, `alert-worker` | Mail and alerts waiting to go, and every account's name and email address |
| `db_federation_url` | `federation-worker` | What organizations on this deployment share with each other |
| `db_dispatcher_url` | `dispatcher`, `isolation-report`, `restore-reconcile` | The outbox, with no content |
| `db_secrets_url` | `worker`, `agent-worker`, `connector-worker` | Sealed secrets, which still need the private key |
| `sealing_private_key.pem` | `worker`, `agent-worker`, `connector-worker`, `mail-worker` | Opens what the secrets role reads, such as customers' AI model keys and connection credentials, and the signing secrets of webhooks to other systems |
| `temporal_codec_key` | `worker`, `agent-worker`, `knowledge-worker`, `dispatcher`, `connector-worker`, `federation-worker` | Temporal payloads |
| `evaluation_signing_key.pem` | `agent-worker` | Can forge the passed checks that an assistant needs before it is published |
| `objects_access_key`, `objects_secret_key` | `web`, `worker`, `agent-worker`, `knowledge-worker`, `federation-worker`, `migrate`, `isolation-report`, `restore-reconcile` | Customer bytes |
| `objects_ledger_*` | `dispatcher` | The tombstone ledger prefix |
| `objects_identity` | `objects` | Every object store identity |
| `db_migrator_url` | `migrate`, `isolation-report` | Owns every table. It can also issue setup codes, verify a sign-in domain and lift a stop switch |
| `db_temporal_password` | `postgres`, `temporal`, `temporal-schema` | Temporal's own database: which runs exist, and their IDs. What they carry is encrypted with `temporal_codec_key` |
| `db_superuser_password` | `postgres`, `provision-roles`, `provision-federation` | Everything in the database |
| `auth_secret` | `web`, `auth-restore` | Sessions, provider tokens from sign-in, and the keys and recovery codes for two-step sign-in. **Changing it locks out everyone who uses two-step sign-in.** Read [secrets](secrets.md) first |
| `next_server_actions_key` | `web` | Action encryption |
| `mail_relay_password` | `mail-worker` | Sending mail as you, through your relay |
| `telegram_bot_token`, `web_push_private_key` | `alert-worker` | Sending alerts as you |
| `speech_key` | `alert-worker` | Using your speech service at your cost |
| `db_operator_url`, `db_support_url` | No service. The files you made in `.local/operator`, if you did | Prices, customers' standing and published incidents for the first, and every support ticket for the second |

1. Stop sends: `compose stop connector-worker`. Stop each service that holds the credential too, if you can do without it.
2. For a database password, follow "Database passwords" in [secrets](secrets.md). Each login has a `*_password` file as well as its `*_url` file, and both have to change. For the workers' logins, `provision-roles` sets the password from that file at every `compose up`, so if you change only the role and the `*_url` file, **the stolen password comes back**.
3. For an object store key, change its identity in `objects_identity`, update the secret files, and restart.
4. **Do not simply replace `temporal_codec_key` or `sealing_private_key.pem`.** The codec takes one key, so open runs could no longer read their history. It has no working rotation path yet, so stop, and take it to whoever owns security at your site. For the sealing key, follow "The sealing key pair" in [secrets](secrets.md), which keeps the old key beside the new one until every secret has moved. Whoever took the old key can still open a copy of the database they took with it, so the credentials themselves have to be changed at their providers as well.
5. Then read the audit trail and the logs for what the credential did.

See [secrets](secrets.md). A connector credential or an AI model key is a customer's, so tell its owner, and they make a new one at that company.

## Model provider outage

**You will see:** assistant runs failing with `The approved model was not available, so nothing was sent to another one.`, and `agent.activity_failed` in the `agent-worker` log. If the provider cannot be reached at all, its gateway logs `egress_gateway.target_unreachable`.

`agent-worker` makes every model call. It has no route out, so each hosted provider has a gateway of its own in `compose.models.yaml`. Name that file and the profile, or Compose does not see the gateway. For OpenAI:

```sh
compose ps agent-worker
compose logs --since 15m agent-worker
compose -f infrastructure/compose/compose.models.yaml --profile model-openai ps egress-openai
compose -f infrastructure/compose/compose.models.yaml --profile model-openai logs --since 15m egress-openai
```

The others follow the same pattern, such as `model-anthropic` and `egress-anthropic`. If your own helper already names the file and the profile, leave them out here.

| What you find | What it means | What to do |
|---|---|---|
| `target_unreachable` from one gateway | The provider, or your route to it | Check the route and the gateway's target, then the provider's own status |
| A gateway that keeps restarting | Its `ENSEMUS_EGRESS_` target is empty or not `host:port` | Fix the setting, then recreate the gateway, `web` and `agent-worker` |
| `agent.activity_failed`, and the gateway is quiet | The provider answered with a refusal, or the key is no longer good | The key is the customer's. Ask an admin to test the model on their Models page |
| `agent-worker` is not running | No assistant can work, whatever the provider does | `compose up -d agent-worker` |

- **What happens by itself:** a call that fails for a passing reason is tried up to three more times, seconds apart. Then the run fails. If `agent-worker` is down, a run waits up to five minutes for it. A run that failed because the model or a worker was not available is started again up to twice, 5 and then 20 minutes later, with at most 20 such starts a day for one organization.
- **A run never moves to another provider unless the organization chose one for that.** So do not expect it, and do not promise it.
- **Reversible step:** to stop calls that fail or may still be billed, stop that one provider with [the stop switch](#stop-every-assistant).
- **Fallback:** people can do the work themselves, or an admin can approve a model from another provider.
- **Tell people it is the provider,** with `model_provider` as the origin. See below.
- **Afterwards:** release the switch if you set one. A run that used up its two new tries does not start again by itself, so people start it.

## Telling people

**Nothing tells people by itself.** No email or notification goes out about an incident. There is a status page, at `/status`, that anyone can open without signing in, and it shows only what you publish. It is served by `web` from PostgreSQL, so it is down when they are. Keep another way to reach people for that.

Say what is affected, what still works, and what you do not know yet. Say plainly when the cause is a relay or provider, not Ensemus. Anything promised about timing is for the agreement. Sovereign sites run this themselves, and the vendor is not told unless they choose to.

### Publish on the status page

These commands use the role `ensemus_operator`, which cannot log in until you allow it. Do that now, not during an incident: follow "Publish your support hours" in [Support access](support-access.md), which also defines the `operator` helper used here. Each command takes a JSON file in `.local/operator`.

**1. Open it.** Nobody outside sees this yet. Write `incident.json`, and run `operator incident open incident.json`:

```json
{
  "operatorRef": "change-1042",
  "severity": "high",
  "origin": "model_provider",
  "providerKind": "openai_hosted",
  "publicTitle": "Assistants are slow or failing",
  "commanderRef": "on-call-1",
  "isDrill": false,
  "startedAt": "2026-01-01T09:30:00Z"
}
```

`severity` is `critical`, `high` or `medium`. `origin` is `ensemus`, `model_provider`, `connector_provider` or `unknown`, and it decides whose problem the page says it is. Use `null` for `providerKind` when there is none. Keep the ID after `incident:` in the `incident.opened` line, because no command lists them.

**2. Say something.** Write `update.json`, and run `operator incident update update.json`:

```json
{
  "incidentId": "00000000-0000-4000-8000-000000000001",
  "state": "identified",
  "publicMessage": "A model provider is having problems. Your own work is not affected.",
  "authorRef": "on-call-1",
  "publish": true
}
```

`state` is `investigating`, `identified` or `monitoring`. Add `origin` to correct it. **With `publish` as `true`, the title and every update so far become public, and you cannot take them back.** Every later update is public too, even with `publish` as `false`. So write each update as if it were public, and never name a customer.

**3. End it.** Write `resolve.json`, and run `operator incident resolve resolve.json`. This is final, and the message is public if the incident is:

```json
{
  "incidentId": "00000000-0000-4000-8000-000000000001",
  "authorRef": "on-call-1",
  "postmortemRef": "review-1042",
  "message": "The provider has recovered. Start any failed assistant run again."
}
```

`postmortemRef` is your own reference to the review you wrote. For `medium` it can be `null`.

There are four more commands. `roles` records who leads what, `drill` records an exercise, and `vulnerability` and `move` record a security report and its progress. A drill can never be published.

| What you see | Exit status | What it means |
|---|---|---|
| `incident.command_completed` | 0 | It worked. Open `/status` to see what people see |
| `incident.refused` with `INVALID_COMMAND_OR_CONFIGURATION` | 2 | The file is not valid. A field is missing, unknown or misspelled, or a time has no zone |
| `incident.failed` with `PREREQUISITES_INCOMPLETE` | 2 | A `critical` or `high` incident needs a `postmortemRef` before it ends |
| `incident.failed` with `INVALID_STATE` | 2 | It has already ended, or you tried to publish a drill, or to end it with `update` |
| `incident.failed` with `28000`, `28P01` or `ConfigError` | 2 | The role cannot log in, or its address is wrong or missing |

## After any incident

- `compose ps` shows everything `healthy`.
- `dead` is zero in `platform.outbox_events`, and `ledger-backlog.js` is back to zero.
- Each `unknown` action has someone on it.
- A person can create work, approve it and see it finish.
- If you stopped the connector worker or anything else that sends, decide on purpose whether to start it again.
- `halt-global.js list` prints nothing, unless you mean to leave a switch on.
- If you published an incident, you ended it on the status page.
- If you restored anything, you followed [after a restore](after-a-restore.md).

## When these steps will not help

- **A suspected cross-tenant exposure or forged data.** Stop sends and keep the logs. Do not try to clean it up. Tell whoever owns security at your site, because the evidence matters.
- **Anything sent already.** A backup cannot call an email back. Reconcile with the relay's log.
- **Anything that needs a person's decision about their own data.** The commands here print IDs and counts on purpose. Ask the person, and do not go reading their content to judge it.
