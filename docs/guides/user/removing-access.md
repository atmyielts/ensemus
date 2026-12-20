---
title: Removing access to a source
audience: user
area: knowledge
tickets: [KNOW-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/knowledge/sources/[sourceId]/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/sources/[sourceId]/purge/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/page.tsx, apps/web/src/server/knowledge-actions.ts, apps/web/src/lib/reason-words.ts, apps/web/src/lib/messages.ts, packages/application/src/knowledge/purge.ts, packages/application/src/knowledge/sources.ts, packages/workflows/src/knowledge-purge-activities.ts, packages/database/migrations/0205_knowledge_purge_proof.sql, packages/database/migrations/0501_saas_security.sql, packages/database/migrations/0515_delegated_material_erasure.sql, packages/domain/src/knowledge.ts, packages/domain/src/policy.ts, tests/integration/knowledge-purge.test.ts, tests/integration/knowledge-source-authority.test.ts, tests/integration/knowledge-raw-objects.test.ts, tests/integration/knowledge-restore.test.ts, packages/workflows/src/knowledge-purge-step.test.ts, tests/browser/specs/knowledge-source-management.spec.ts]
tests: [tests/integration/knowledge-purge.test.ts, tests/integration/knowledge-source-authority.test.ts, tests/integration/knowledge-raw-objects.test.ts, tests/integration/knowledge-restore.test.ts, packages/workflows/src/knowledge-purge-step.test.ts, tests/browser/specs/knowledge-source-management.spec.ts]
---

# Removing access to a source

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A source is a document in [Knowledge](knowledge-and-citations.md). You can stop one person or team from reading it, or remove it for everyone. Owners, admins and the person who added the document can do both.

## Stop one person or team

1. Open **Knowledge** and select the document.
2. Under **Source access**, press **Remove access for** that person or team.

It takes effect at once. The document, its passages and any saved answer that used it are gone for them. They keep access if they are also in a team that has it, or if it is shared with everyone, so check the rest of the list.

**Make this source more private** can stop more people in one step. At **Confidential**, sharing with everyone stops working. At **Restricted**, teams stop working too. Those entries stay in the list, marked **Not in effect at this privacy level**.

For a file from a connected account, change who can read it in that service. Ensemus follows at the next sync.

## Remove it for everyone

There is no undo. To use the document again, you have to add it again.

1. Open the document and expand **Remove this source**.
2. Under **Removal**, choose **Revoke source access** or **Delete source**. Both close the document and remove the same things. Only the status on the record differs.
3. Give a **Reason**.
4. Tick **I understand this source cannot be reopened**.
5. Press **Close source and start removal**.

Nobody can read the document from that moment. The stored copies are then removed in the background.

If a connection is revoked, or a file is gone from the connected service, Ensemus closes that source by itself at a regular check.

## What is removed and what stays

| Removed | Stays |
|---|---|
| The file and its earlier versions | The audit record that it was removed, without its contents |
| Its passages and what was made for search by meaning | Copies people downloaded |
| Saved answers that used it | The original in the connected service |
| Facts that rest only on it | What was already sent to an AI model's provider |
| What assistants recorded in runs that used it, and files and copied work made from it | Backups, for as long as your operator keeps them |

A fact that also rests on another document is kept, and shows **Needs another review**.

If your organization is restored from a backup, Ensemus applies the removal again. See [What happens to deleted content](deleted-content.md).

## How long it takes

Closing takes effect at once. Removing the copies starts straight away, but Ensemus gives no finishing time. If something cannot be confirmed as gone, it tries again by itself: first at a regular check after 10 minutes or more, then with longer waits, up to about 16 hours apart. After 8 of these, about a day and a half in all, it stops.

Choose **View removal progress** on the closed document. The page is called **Source removal** and shows **What has been removed**, when it was requested, and **Next scheduled check** if there is one. Trust it as finished only when it says **Done** and shows a **Confirmed** date. **Failed** means the last try did not finish. It is not final while there is a **Next scheduled check**.

| What you see | What it means |
|---|---|
| Removal is still being checked. | It is going on, or waiting for its next try |
| Some older delegated work still needs an administrator to verify its removal. | Ensemus cannot confirm this part alone. Tell your administrator |
| Automatic repair has reached its limit. An administrator needs to investigate; the source remains closed. | It has stopped trying. Contact whoever runs your deployment, or [support](support.md) |

## If there is a legal hold

The page does not name the hold, so ask an owner. See [Legal hold](legal-hold.md).

- **An Entire organization hold** that is already in place stops you from closing the document. You see **Something went wrong on our side. Please try again.** The document stays open, and people can still read it.
- **Any other active hold**, even on something unrelated, lets the document close, but its stored copies stay. The page says **Removal is still being checked.** If the tries run out first, releasing the hold does not start them again. Contact whoever runs your deployment.

## Before you start

- If you are a member, save the address of the **Source removal** page. Once the document is closed it leaves your list, and that address is your way back. Owners and admins still see it in the list, as **Source with limited access**.
- If the document was indexed for search by meaning, its text was sent to a model. Removing it here does not reach that provider. See [How documents are indexed](embeddings.md).
- To end a whole connection, see [Connecting other systems](connections.md).
