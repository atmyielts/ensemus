---
title: Opening a customer workspace, and suspension
audience: operator
area: op-run
tickets: [OPS-21]
modes: [cloud, byom]
status: written_untested
sources: [workers/workflow/src/ops.ts, workers/workflow/src/ops-tenant.ts, packages/application/src/saas/standing.ts, packages/application/src/saas/tenant-provisioner.ts, packages/database/migrations/0831_tenant_provisioning.sql, infrastructure/compose/postgres/provision.sql, infrastructure/compose/compose.yaml, tests/integration/tenant-provisioning.test.ts]
tests: []
---

# Opening a customer workspace, and suspension

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

One command opens a workspace for a customer and invites the person who will own it. Nobody is in the workspace until that person accepts.

## Before you start

- **The owner has an account.** The command looks the person up by email address and refuses one it does not know. Where sign-up is off, give them a setup code first. See [The first owner and setup token](first-owner.md).
- **A plan is approved.** The command needs the ID of a plan version that fits the customer's mode.
- **The operator role can log in.** `provision.sql` creates `ensemus_operator` unable to log in. Give it a password with `ALTER ROLE`, and keep that credential with the one or two people who open workspaces.

## Step 1: Write the request

Put this in a private file, such as `customer.json`:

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

Run it in the worker image with two database addresses. `DATABASE_URL_OPERATOR` asks for the workspace and `DATABASE_URL_APP` creates it. `DATABASE_URL_APP` has to be the web tier's own login, `db_app_url`. The worker's login is refused.

```sh
node dist/ops.js tenant provision --file customer.json --invitation-file invitation.json
```

The command also reads `ENSEMUS_MODE`, `ENSEMUS_PUBLIC_URL` and `ENSEMUS_MAIL_ENABLED`, with the same values as the web tier, and `SECRET_SEALING_PUBLIC_KEY` where mail is on.

- **Platform mail is on:** leave out `--invitation-file`. The person gets the invitation by email, and no other copy of the link exists.
- **Platform mail is off:** give `--invitation-file` a path that does not exist yet. The invitation is written there, readable only by you. Open `/invite/` followed by the `invitationToken` from the file, send that address to the person by a private route, and delete the file.

**Success looks like this:** a line holding `tenant.provisioned` with the new organization's ID, and exit status 0. The link is never printed.

## Step 3: The owner accepts

They open the link, sign in with the account you named, and choose `Accept invitation`. The link works once, for that account, for seven days.

## When it refuses

| What you see | What it means | What to do |
|---|---|---|
| `tenant.refused` with `INVALID_COMMAND_OR_CONFIGURATION` | The file is not valid, or `--invitation-file` was given with mail on or left out with mail off | Fix the file or the option, then run it again |
| `tenant.failed` with `NOT_FOUND` | Nobody has an account with that email address | Give them a setup code, then run it again with the same file |
| `tenant.failed` with `VERSION_CONFLICT` | This request key already opened a workspace, or the request changed | Check the first run. Use a new key only for a new customer |
| `tenant.failed` with `PLAN_NOT_AVAILABLE` | The plan version is not approved, or does not fit the mode | Choose another plan version |

Nothing is created when the command refuses, so it is safe to run again with the same file.

## If the invitation is lost or runs out

It cannot be issued again, and no command withdraws one. The workspace stays empty. Use a new request key to open another.

## Suspending and resuming

```sh
node dist/ops.js tenant suspend --file standing.json
node dist/ops.js tenant resume --file standing.json
```

The file holds `organizationId`, `operatorRef` and `reasonCode`. Suspending stops work and assistants and deletes nothing. Billing, support and export stay open to the customer.
