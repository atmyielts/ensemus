---
title: API keys and webhooks
audience: user
area: integrations
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/developers/page.tsx, apps/web/src/components/automation/secret-forms.tsx, apps/web/src/server/developer-actions.ts, apps/web/src/app/api/v1/key/organizations/[organizationId]/work-units/[workUnitId]/route.ts, packages/application/src/api-keys-and-webhooks.ts, packages/application/src/outgoing-webhook-pass.ts, packages/domain/src/outgoing-webhooks.ts, workers/workflow/src/webhook-sender.ts, packages/database/migrations/0905_api_keys_and_webhooks.sql, packages/database/migrations/0919_public_doors.sql]
tests: []
---

# API keys and webhooks

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Owners and admins can let another system read work with an API key, and tell it when work changes with a webhook.

## Make an API key

1. On **Work**, follow **Automation** at the bottom of the page, then **Open API keys and webhooks**.
2. In **New API key**, give it a name, choose the member it reads work as, and press **Make API key**.
3. Copy the key. It is shown only once.

The other system sends it as `Authorization: Bearer ens_…` to `/api/v1/key/organizations/<company>/work-units/<work>`. It gets the title, status and dates of work that member can read, and nothing else. Press **Revoke** to stop a key at once.

## Add a webhook

1. In **New webhook**, give it a name and an https address, and tick what to send.
2. Press **Add webhook**, and copy the signing secret. It is shown only once.

Each delivery says what happened and to which work, by ID. It never includes titles or other content. Check the `X-Ensemus-Signature` header with the signing secret, and read details with an API key.

## When nothing arrives

Deliveries are sent only once your operator has turned outgoing webhooks on. A webhook whose deliveries keep failing is paused, and says so.

If it says it needs a new signing secret, or that its secret can no longer be opened, remove it and add it again, and give the new secret to the other system.

After Ensemus is restored from a backup, every API key is revoked and every webhook is paused. Make new keys, and turn on the webhooks you still want.
