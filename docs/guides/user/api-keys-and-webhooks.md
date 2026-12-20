---
title: API keys and webhooks
audience: user
area: integrations
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/developers/page.tsx, apps/web/src/components/automation/secret-forms.tsx, apps/web/src/server/developer-actions.ts, apps/web/src/server/key-api.ts, apps/web/src/server/work-body.ts, apps/web/src/app/api/v1/key/organizations/[organizationId]/work-units/route.ts, apps/web/src/app/api/v1/key/organizations/[organizationId]/work-units/[workUnitId]/route.ts, apps/web/src/app/api/v1/key/organizations/[organizationId]/work-units/[workUnitId]/comments/route.ts, packages/database/src/api-keys.ts, packages/application/src/api-keys-and-webhooks.ts, packages/application/src/outgoing-webhook-pass.ts, packages/domain/src/outgoing-webhooks.ts, workers/workflow/src/webhook-sender.ts, packages/database/migrations/0905_api_keys_and_webhooks.sql, packages/database/migrations/0919_public_doors.sql, packages/database/migrations/0933_api_key_writes.sql]
tests: [packages/domain/src/outgoing-webhooks.test.ts, packages/database/src/api-keys.test.ts]
---

# API keys and webhooks

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Owners and admins can let another system read work with an API key, and make work and comments too if they choose so. A webhook tells that system when work changes.

## Make an API key

1. On **Work**, follow **Automation** at the bottom of the page, then **Open API keys and webhooks**.
2. In **New API key**, give it a name. Under **Reads work as**, choose a member.
3. Tick **It may also make work and comments, as me** only if the system needs that. The key then acts as you, and the member you chose does not count.
4. Press **Make API key** and copy the key. It is shown only once.

A key can do only what the person it acts as can do now, and only what is in the table below. It never approves, decides, invites anyone, changes a setting or makes another key. Press **Revoke** to stop a key at once.

**A key made for someone else shows only work that both of you can open.** It never shows you work that is closed to you, even if that member gets a higher role later. It stops working when either of you leaves. Your own key shows everything you can open.

**What a key may do never changes.** The list shows it beside each key. To change it, make another key and revoke the old one. Keys made before this choice existed only read.

**Work and comments made with a key look like your own.** Nobody can make a key that writes in someone else's name, so the person whose name should be on them makes the key. They have to be an owner or admin. The audit log names the key.

## Use an API key

The other system sends the key as `Authorization: Bearer ens_…`. Every address starts with `/api/v1/key/organizations/<company>/work-units`.

| What it does | Request |
|---|---|
| List work, newest first | `GET` that address. Add `?status=` for one status. `next_cursor` in the answer goes into `?cursor=` for the next page |
| Read one piece of work | `GET …/<work>` |
| Make work | `POST` that address, with a `title` and an `objective` |
| Comment on work | `POST …/<work>/comments`, with a `body` |

- It gets the title, status and dates of work, and nothing else. A comment is answered with its ID.
- `POST` needs a key that may make work and comments, and an `Idempotency-Key` header of 8 to 128 characters. If the system is not sure a request arrived, it sends the same one again with the same header, and nothing is made twice.
- Work that the key does not show, a key that is revoked, and a key that may not do this all get the same answer, 404.
- While the company is being restored from a backup the answer is 503. The system waits the seconds in `Retry-After`, then sends the request again.

## Add a webhook

1. In **New webhook**, give it a name and an https address, and tick what to send: work that is made, changes status, gets an owner, someone on it, a comment or a file, and approvals that are asked for or decided.
2. Press **Add webhook**, and copy the signing secret. It is shown only once.

Each delivery says what happened and to which work, by ID. It never includes titles or other content. Check the `X-Ensemus-Signature` header with the signing secret, and read details with an API key.

## When nothing arrives

Deliveries are sent only once your operator has turned outgoing webhooks on. A webhook whose deliveries keep failing is paused, and says so.

If it says it needs a new signing secret, or that its secret can no longer be opened, remove it and add it again, and give the new secret to the other system.

After Ensemus is restored from a backup, every API key is revoked and every webhook is paused. Make new keys, and turn on the webhooks you still want.
