---
title: Opening a customer workspace, and suspension
audience: operator
area: op-run
tickets: [OPS-21]
modes: [cloud, byom]
status: written_untested
sources: [workers/workflow/src/ops.ts, workers/workflow/src/ops-tenant.ts, packages/application/src/saas/standing.ts, packages/application/src/saas/tenant-provisioner.ts, packages/application/src/saas/subscriptions.ts, packages/config/src/index.ts, packages/database/migrations/0738_native_human_readers.sql, packages/database/migrations/0831_tenant_provisioning.sql, infrastructure/compose/postgres/provision.sql, infrastructure/compose/compose.yaml, tests/integration/tenant-provisioning.test.ts, packages/database/src/portal.ts, packages/database/src/api-keys.ts, packages/application/src/automation-pass.ts, packages/database/src/public-doors.ts]
tests: []
---

# Opening a customer workspace, and suspension

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

One command opens a workspace for a customer and invites the person who will own it. Nobody is in the workspace until that person accepts.

## Before you start

- **The owner has an account.** The command looks the person up by email address and refuses one it does not know. Where sign-up is off, give them a setup code first. See [The first owner and setup token](first-owner.md).
- **A plan is approved.** The command needs the ID of a plan version that fits the customer's mode. No plan exists until you publish one: see [Billing operations](billing-operations.md). Without billing turned on, the workspace opens, but its assistants cannot use an AI model and nothing is billed. Its subscription and billing period start all the same, so if you turn billing on later, every period that has ended by then is invoiced.
- **The operator role can log in.** `provision.sql` creates `ensemus_operator` unable to log in. Let it log in, give it a password and write its address to `.local/operator/db_operator_url`, as step 1 of [Billing operations](billing-operations.md) shows. Keep that file with the one or two people who open workspaces.

## Step 1: Write the request

Put this in a private file, such as `.local/operator/customer.json`, with mode `644` so the container can read it:

```json
{
  "organizationName": "Generated Customer",
  "commercialMode": "cloud",
  "ownerEmail": "owner@example.invalid",
  "planVersionId": "00000000-0000-4000-8000-000000000001",
  "operatorRef": "change-1042",
  "requestKey": "generated-customer-2026-01"
}
```

`commercialMode` is `cloud` or `byom`. `operatorRef` is your own reference, and it is kept. `requestKey` is 16 to 128 characters and belongs to this one customer: the same key never opens a second workspace.

## Step 2: Run the command

`compose` is the helper from [Installing with Docker Compose](install-compose.md). Run the command in the worker image, from the repository folder, with two database addresses. `DATABASE_URL_OPERATOR` asks for the workspace and `DATABASE_URL_APP` creates it. `DATABASE_URL_APP` has to be the web tier's own login, `db_app_url`. The worker's login is refused. Compose gives the `worker` service neither of these, so the command below mounts both files.

The invitation is written by the container's own user, which has the number 1000. Make a folder that user can write to:

```sh
mkdir -p .local/operator/out
sudo chown 1000 .local/operator/out
```

```sh
compose run --rm --no-deps -T \
  -v "$PWD/.local/operator/customer.json:/operator/customer.json:ro" \
  -v "$PWD/.local/operator/db_operator_url:/operator/db_operator_url:ro" \
  -v "$PWD/.local/secrets/db_app_url:/operator/db_app_url:ro" \
  -v "$PWD/.local/operator/out:/operator/out" \
  -e DATABASE_URL_OPERATOR_FILE=/operator/db_operator_url \
  -e DATABASE_URL_APP_FILE=/operator/db_app_url \
  -e ENSEMUS_PUBLIC_URL=https://localhost:8443 \
  worker node dist/ops.js tenant provision --file /operator/customer.json --invitation-file /operator/out/invitation.json
```

The command also reads `ENSEMUS_MODE`, `ENSEMUS_PUBLIC_URL` and `ENSEMUS_MAIL_ENABLED`, with the same values as the web tier, and `SECRET_SEALING_PUBLIC_KEY` where mail is on. The `worker` service has only the first. Give your own public address in `ENSEMUS_PUBLIC_URL`, with no slash at the end.

- **Platform mail is on:** leave out `--invitation-file` and the `out` folder. Add `-e ENSEMUS_MAIL_ENABLED=true`, `-v "$PWD/.local/secrets/sealing_public_key.pem:/operator/sealing_public_key.pem:ro"` and `-e SECRET_SEALING_PUBLIC_KEY_FILE=/operator/sealing_public_key.pem`. The person gets the invitation by email, and no other copy of the link exists.
- **Platform mail is off:** give `--invitation-file` a path that does not exist yet. The invitation is written there, readable only by user 1000 and by `root`, so you may need `sudo` to read it. Take your public address, then `/invite/`, then the `invitationToken` from the file. Send that address to the person by a private route, and delete the file.

**Success looks like this:** a line holding `tenant.provisioned` with the new organization's ID, and exit status 0. The link is never printed.

## Step 3: The owner accepts

They open the link, sign in with the account you named, and choose `Accept invitation`. The link works once, for that account, for seven days.

## When it refuses

| What you see | What it means | What to do |
|---|---|---|
| `tenant.refused` with `INVALID_COMMAND_OR_CONFIGURATION` | The file is not valid, `--invitation-file` was given with mail on or left out with mail off, or `ENSEMUS_PUBLIC_URL` is missing | Fix the file, the option or the setting, then run it again |
| `tenant.failed` with `ConfigError` | A database address or the sealing key is missing | Check the `-v` and `-e` lines |
| `tenant.failed` with `EISDIR` | A database address or sealing key file was not on the host, so Docker made an empty folder with that name | Remove the empty folder, put the file there and run it again |
| `tenant.failed` with `EEXIST` | The invitation file is already there | Name a new file |
| `tenant.failed` with `EACCES` | User 1000 cannot write to the `out` folder | Run the `chown` line above |
| `tenant.failed` with `28P01` or `28000` | A database login was refused | Check the password, and that `ensemus_operator` can log in |
| `tenant.failed` with `NOT_FOUND` | Nobody has an account with that email address | Give them a setup code, then run it again with the same file |
| `tenant.failed` with `VERSION_CONFLICT` | This request key already opened a workspace, or the request changed | Check the first run. Use a new key only for a new customer |
| `tenant.failed` with `PLAN_NOT_AVAILABLE` | The plan version is not approved, or does not fit the mode | Choose another plan version |
| `tenant.failed` with `RATE_CARD_NOT_APPROVED` | The plan's rate card was replaced, or its date has not come yet | Publish a new plan version on the current card |

Exit status 2 means it refused, and 1 means something failed, such as no database. Nothing is created when the command refuses, so it is safe to run again with the same file.

## If the invitation is lost or runs out

It cannot be issued again, and no command withdraws one. The workspace stays empty. Use a new request key to open another.

## Suspending and resuming

Put this in `.local/operator/standing.json`, with mode `644`:

```json
{
  "organizationId": "00000000-0000-4000-8000-000000000002",
  "operatorRef": "change-1043",
  "reasonCode": "OPERATOR_REQUEST"
}
```

`reasonCode` is your own code, in capitals, digits and underscores. These two commands need no operator login:

```sh
compose run --rm --no-deps -T -v "$PWD/.local/operator/standing.json:/operator/standing.json:ro" \
  worker node dist/ops.js tenant suspend --file /operator/standing.json
compose run --rm --no-deps -T -v "$PWD/.local/operator/standing.json:/operator/standing.json:ro" \
  worker node dist/ops.js tenant resume --file /operator/standing.json
```

**Success looks like this:** a line holding `tenant.standing_changed`, and exit status 0. You get the same when the organization was already in that state. Owners are notified of a change.

Suspending stops work and assistants and deletes nothing. Billing, support and export stay open to the customer.

**Links, keys and automation stop too.** While an organization is suspended, its client portal links, API keys, and the addresses of its rules and shared inboxes answer as if they did not exist. Mail forwarded to a shared inbox in that time is refused, not kept. Its rules, digests, inbox sorting and webhooks to other systems wait, and the first pass after you resume it picks up what is due. One job goes on: erasing what a person asked an assistant to forget.

While an organization is read-only, portal links and API keys still read, and nothing new comes in through any of them.

Two things go on in any standing: results from a payment provider, and directory sync (SCIM), so that a payment is never lost and someone who leaves still loses access.

Resuming also opens an organization that is read-only because of a late invoice or too many members for its plan. If it still has too many when its next billing period starts, it becomes read-only again. While an organization is leaving, both commands refuse and answer `tenant.failed` with `INVALID_TRANSITION`. `NOT_FOUND` means no such organization, or a deleted one.
