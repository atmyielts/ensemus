---
title: Support access and break-glass
audience: operator
area: op-run
tickets: [OPS-24]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/compose/postgres/provision.sql, infrastructure/compose/compose.yaml, docs/00-foundation/adr/ADR-032-saas-operations-and-billing.md, infrastructure/compose/postgres/upgrade-roles-m8.sql, packages/database/migrations/0501_saas_security.sql, packages/saas/src/support.ts, packages/application/src/saas/break-glass.ts, packages/application/src/saas/support-desk.ts, packages/config/src/index.ts, workers/workflow/src/ops.ts, workers/workflow/src/ops-desk.ts, packages/database/migrations/0822_support_access_notice.sql, apps/web/src/app/o/[organizationId]/account/support/page.tsx, apps/web/src/app/o/[organizationId]/account/break-glass/page.tsx, tests/integration/saas-schema.test.ts]
tests: []
---

# Support access and break-glass

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**The default is no support access to customer content.** No role, command or page gives a support person a way to read a customer's work, files, connections or secrets.

**There is a support desk, for tickets.** It is a set of commands, and you have to let its database role log in before it works.

**Break-glass opens nothing.** Support can ask and people can sign, but only where it is switched on, and Compose has no way to switch it on. Nothing reads content because of a signed request.

## What holds this default

It comes from what exists, not from a promise about behaviour.

- **There is no support console.** The desk is a command that someone with the shell on the host runs. A support person has no page to sign in to.
- **The desk uses its own role, `ensemus_support`, and it starts unable to log in.** `provision.sql` creates it `NOLOGIN`, so no credential for it exists in a default install.
- **Its table grants reach only the `support` schema**, which holds tickets, their messages, coverage hours and break-glass records. It has no grant on `work`, `integrations`, `secrets`, `org`, `identity` or `billing`. A ticket holds what a customer chose to write, and nothing else.
- **`tests/integration/saas-schema.test.ts` checks the role's reach from the database catalog.** That test needs PostgreSQL, and it was not run for this page.

The role sees the tickets of every organization. So anyone who can use the desk can read what any customer wrote in a ticket.

## What this does not limit

This default is a limit on the support role. **It is not a limit on whoever runs the deployment.** Be plain about this with your own people and your customers:

- Anyone with the database superuser password can read every table.
- Anyone with the shell on the host can read the secret files that the services read, and so can act as those services.
- Anyone with `db_app_url` can act as the application role. It still has to name a tenant, and it can name any.

So keep those to named people, and keep a record of who has them. In the hosted modes, that is the service's operators. In Sovereign, the customer runs the deployment, and the vendor has no access unless the customer gives it. Any access rule above this is for the agreement, and this page does not state one.

## What customers see

Everyone in an organization can open **Account and support**, then **Support**, and open a ticket. Owners and admins see every ticket, and a member sees their own. It works while an organization is suspended too. See [Getting support](../user/support.md).

**Nothing tells you that a ticket has arrived.** Look at the queue yourself, as often as your agreement needs.

## Set up the desk

`compose` is the helper from [Installing with Docker Compose](install-compose.md).

**1. Let the role log in.** Open the database as the superuser:

```sh
compose exec postgres psql -U postgres -d postgres
```

```text
ALTER ROLE ensemus_support LOGIN;
\password ensemus_support
\q
```

`\password` prompts for the value. Use a long one made only of letters and digits, such as the output of `openssl rand -hex 24`.

**2. Put its address in a private folder:**

```sh
mkdir -p .local/operator
chmod 700 .local/operator
mkdir -m 777 .local/operator/out
```

The file is `.local/operator/db_support_url`, with one line:

```text
postgres://ensemus_support:REPLACE_WITH_THE_PASSWORD@postgres:5432/ensemus
```

Set that file, and each input file you put beside it, to mode `644`, so the container can read it. The folder keeps other people on the host out.

**3. Define a helper.** No Compose service carries this address, so the helper passes it in. Run it from the repository folder:

```sh
desk() {
  compose run --rm --no-deps -T \
    -v "$PWD/.local/operator/db_support_url:/operator/db_support_url:ro" \
    -v "$PWD/.local/operator/$2:/operator/input.json:ro" \
    -v "$PWD/.local/operator/out:/out" \
    -e DATABASE_URL_SUPPORT_FILE=/operator/db_support_url \
    worker node dist/ops.js desk "$1" --file /operator/input.json ${3:+--output-file "/out/$3"}
}
```

To close the desk again, run `ALTER ROLE ensemus_support NOLOGIN;` the same way.

## Answer tickets

Every command takes one JSON file. An unknown field is refused, and so is a missing one.

**See what is waiting.** Put this in `queue.json`, and run `desk queue queue.json`:

```json
{ "status": "open", "limit": 50 }
```

`limit` is 1 to 100. `status` can be `open`, `waiting_on_customer`, `waiting_on_support`, `resolved` or `closed`, or leave it out for all of them. You get one `desk.queue_item` line for each ticket, with its `organizationId`, its ID in `tableRef` after `ticket:`, and its status. The one that has waited longest without a change comes first. No line shows what the ticket says.

**Read one.** Put the two IDs in `ticket.json`, and run `desk show ticket.json ticket-1042.json`:

```json
{
  "organizationId": "00000000-0000-4000-8000-000000000001",
  "ticketId": "00000000-0000-4000-8000-000000000002"
}
```

The ticket and its messages go to that name in `.local/operator/out`, and not to the screen. The name must not exist yet. The container's user owns the file and nobody else can read it, so you may need `sudo`. Delete it when you are done. **The database keeps no record that you opened it.** The `desk.ticket_opened` line on your screen is the only one.

**Reply.** Run `desk reply reply.json`:

```json
{
  "organizationId": "00000000-0000-4000-8000-000000000001",
  "ticketId": "00000000-0000-4000-8000-000000000002",
  "agentRef": "support-7",
  "body": "Thank you. We are looking at this now."
}
```

The customer reads it on the same page, and the person who opened the ticket gets a notification. The ticket then shows `waiting_on_customer`. `agentRef` is any name or reference you choose, and it is kept with the reply. **It is not checked**, so make it a rule that people use their own. The desk has no command to close a ticket. The customer closes it.

## Publish your support hours

The hours appear on every organization's Support page, under **When support is available**. Until you publish some, it says that no hours have been published. This uses the other operator role, `ensemus_operator`. Let it log in and write `db_operator_url` with Step 1 of [Billing operations](billing-operations.md), then define this helper:

```sh
operator() {
  compose run --rm --no-deps -T \
    -v "$PWD/.local/operator/db_operator_url:/operator/db_operator_url:ro" \
    -v "$PWD/.local/operator/$3:/operator/input.json:ro" \
    -e DATABASE_URL_OPERATOR_FILE=/operator/db_operator_url \
    worker node dist/ops.js "$1" "$2" --file /operator/input.json
}
```

1. Write `hours.json`, and run `operator desk coverage-draft hours.json`. Day `0` is Sunday:

```json
{
  "operatorRef": "change-1042",
  "staffedByRef": "support-team",
  "timezone": "Asia/Tashkent",
  "windows": [{ "day": 1, "from": "09:00", "to": "18:00" }]
}
```

2. Keep the ID after `coverage:` in the `desk.coverage_drafted` line. No command lists them.
3. Write `coverage.json` with that ID, and run `operator desk coverage-approve coverage.json`. It publishes these hours and retires the ones before:

```json
{ "coverageId": "00000000-0000-4000-8000-000000000003", "operatorRef": "change-1042" }
```

To take the hours down, run `operator desk coverage-retire coverage.json`. Publish only hours that people will really work.

## Break-glass: what is built

These exist and are enforced by the database:

| What | How it holds |
|---|---|
| A request is a row in `support.break_glass_requests`, and cannot be deleted | A trigger refuses it |
| Its states are `requested`, `authorized`, `denied`, `revoked` and `expired`. `denied`, `revoked` and `expired` are final | A trigger refuses any other move (`BREAK_GLASS_INVALID_TRANSITION`) |
| `authorized` needs an operator's signature and a customer owner's signature | A trigger refuses it with one (`BREAK_GLASS_NEEDS_TWO_AUTHORIZERS`) |
| The operator cannot be the person who asked | The same trigger |
| `authorized` needs a start and an end, no longer than what was asked for | A trigger refuses it (`BREAK_GLASS_NEEDS_TIME_LIMIT`) |
| Signatures cannot change once it has left `requested` | A trigger refuses it (`BREAK_GLASS_IMMUTABLE`) |
| `support.break_glass_log` is append-only | A trigger refuses a change or a delete |

## Break-glass: what is not built

- **No code reads content because of a request.** No role gets a grant from one, and no path checks one. An `authorized` row opens nothing.
- **Compose has no way to turn it on.** `compose.yaml` passes `ENSEMUS_BREAK_GLASS_ENABLED` to no service, so putting it in your settings file does nothing. While it is off, `desk request` and `desk authorize` end with `BREAK_GLASS_DISABLED`, and an owner cannot agree.
- **The owner's page records an answer, and opens nothing.** Owners have **Support access requests**, at `/o/` followed by the organization's ID and `/account/break-glass`. The Support page links to it only while this is on. They can refuse a request or withdraw an agreement there either way. The page tells them that agreeing does not let support see anything.

The commands are there for a future reviewed change: `desk request` asks, as `ensemus_support`, and `desk authorize` signs, as `ensemus_operator`. A request sends every owner a notification. Do not turn it on to try it with real customers, because it asks them to agree to something that does not happen.

Do not write to these tables by hand to make a record look as if the process ran. It would read as a control that was exercised, and it was not.

## Settings

| Setting | Default | What it does |
|---|---|---|
| `ENSEMUS_BREAK_GLASS_ENABLED` | `false` | Off is the launch default. Turning it on lets people ask and sign, and grants nothing. Compose does not pass it |
| `ENSEMUS_BREAK_GLASS_MAX_MINUTES` | None, and there is no default number | The longest a grant could run. With break-glass on and this unset, the configuration refuses to load |

Leave both alone. Whether to ever enable this is for the owner, counsel and an outside review, and reading content through it would need a separate reviewed change.

## When it refuses

| What you see | What it means | What to do |
|---|---|---|
| `desk.failed` with `28000` or `28P01` | The role is still `NOLOGIN`, or the password in the address is wrong | Go back to "Set up the desk" |
| `desk.failed` with `ConfigError` | The command did not get a database address for its role | Use the helper for that command: `desk` for tickets, `operator` for hours |
| `desk.failed` with `NOT_FOUND` | No such ticket in that organization, or the address belongs to another role | Check both IDs, then the address |
| `desk.failed` with `INVALID_STATE` | The ticket is closed, or those hours are not in a state that allows this | Look at the queue again |
| `desk.failed` with `EEXIST` | The output file is already there | Choose another name |
| `desk.refused` with `INVALID_COMMAND_OR_CONFIGURATION` | The file or an option is not valid | Fix the file. Nothing was sent |
| `desk.busy` with `SUPPORT_CONTENT_BUSY` | Something else is using that organization's support records | Run it again. This one exits with status 1, and every other refusal with 2 |
| `permission denied` for `ensemus_support` on any other schema | The role's reach ends at `support` | That is the control working |
| `ops.refused` with `NOT_AN_AREA` | That is not one of the operator's command areas | Check the name. It exits with status 2 |
| A person asks you to look at their content to help | There is no supported way | Ask them to write what you need in the ticket or send it, and not to paste secrets |

Sovereign refuses nothing extra here, and nothing built gives the vendor a path into one.

## What needs a person

The break-glass design needs an outside security review before anyone proposes a way to read through it. Support hours and staffing are the owner's, and this page does not state them.
