---
title: Legal hold
audience: user
area: admin
tickets: [LIFE-03]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/account/legal-holds/page.tsx, apps/web/src/app/o/[organizationId]/account/legal-holds/hold-form.tsx, apps/web/src/server/lifecycle-actions.ts, apps/web/src/lib/account-destinations.ts, apps/web/src/lib/account-reasons.ts, apps/web/src/lib/messages.ts, apps/web/src/server/knowledge-actions.ts, apps/web/src/server/object-actions.ts, packages/application/src/saas/legal-holds.ts, packages/application/src/artifacts.ts, packages/application/src/knowledge/purge.ts, packages/application/src/saas/offboarding.ts, packages/contracts/src/saas.ts, packages/domain/src/policy.ts, packages/database/migrations/0407_object_record_authority.sql, packages/database/migrations/0501_saas_security.sql, packages/database/migrations/0508_object_deletion_authority.sql, packages/database/migrations/0516_raw_source_object_authority.sql, packages/database/migrations/0530_artifact_hold_before_catalog_saas.sql, packages/database/migrations/0820_work_comments.sql, tests/integration/saas-legal-holds.test.ts, tests/integration/saas-object-deletion.test.ts, tests/integration/work-comments.test.ts, tests/stack/saas-lifecycle-api.test.ts, tests/browser/specs/lifecycle.spec.ts]
tests: [tests/integration/saas-legal-holds.test.ts, tests/integration/saas-object-deletion.test.ts, tests/integration/work-comments.test.ts, tests/stack/saas-lifecycle-api.test.ts, tests/browser/specs/lifecycle.spec.ts]
---

# Legal hold

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A legal hold makes Ensemus refuse to delete chosen records while a legal matter is open. It stays until an owner releases it. Whether that meets a legal duty is for your legal adviser to say. Ensemus does not decide it.

Only an owner can see, place or release a hold. For anyone else, admins included, the page is missing from the menu and answers **Page not found**. But someone who tries to delete a held file or comment is told that it is under a legal hold.

## Place a hold

1. Open **Account and support**, then **Legal holds**.
2. Under **Place a hold**, fill in **Matter reference**. Use a reference only, such as a case number. Do not describe the matter.
3. Under **Records to preserve**, choose **Entire organization**, or one or more clients, projects, pieces of work (**work unit**) or files (**artifact**).
4. Press **Place legal hold**.

You see **Legal hold placed. Records within its scope must be preserved until it is released.** The hold joins the list on this page, oldest first, as **Active · records preserved**, with what it covers.

The list shows up to 100 records of each kind, in order of name. If the one you need is not there, choose the client or project it belongs to, or **Entire organization**. A hold cannot be changed later. To cover more, place another one.

## What a hold stops

| You choose | What cannot be deleted |
|---|---|
| A file | That file, but not the comments on its work |
| A piece of work | Its files and its comments |
| A project | The files and comments on its work |
| A client | The files and comments on the work in its projects |
| **Entire organization** | All of these, and also knowledge sources, custom records and the content of meetings |

- Files and comments added to held work later are covered too.
- Held comments cannot be edited either.
- A [retention](retention.md) rule does not remove held files or comments.
- Any active hold, whatever it covers, stops your organization's data from being erased if you leave Ensemus.

While any hold is active, files and knowledge sources that are not held can still be deleted, and they disappear for everyone. But their stored contents stay at least until no hold is left.

## What a hold does not do

- **It does not freeze work.** People can still change titles, descriptions, statuses and custom records.
- **It does not bring anything back.** What was deleted before the hold stays deleted.
- **A narrow hold does not cover company knowledge.** A document in **Knowledge**, a custom record or a meeting about a held client can still be removed. Choose **Entire organization** to cover those. Even then, a team can be deleted.
- **It does not reach outside Ensemus.** Your connected tools and copies people have downloaded follow their own rules.
- **It does not tell anyone.** It goes in the audit log, but no message is sent. Tell the people who need to know.

## Release a hold

1. On **Legal holds**, open **Release this hold**.
2. Under **Reason for releasing this hold**, choose the reason. Today there is only one.
3. Tick the box. It says retention and deletion requests may then remove these records.
4. Press **Release hold**.

The hold stays in the list as **Released**, with both dates. It cannot be turned on again, but you can place a new one. Another hold that covers the same records still protects them.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| This is under a legal hold, so it cannot be deleted. | A hold covers this file or comment. You also see this when you try to edit a held comment | Ask an owner |
| Please check the details and try again. | The reference or the records are missing, or a record is not in this organization | Check the form, and try again |
| Someone else changed this first. Check the latest version and try again. | Another owner changed this hold while you had the page open | Reload the page |
| This organization is busy with another change right now, so nothing was changed. Try again in a moment. | A deletion or another change is under way | Try again shortly |
| Something went wrong. Please try again. | When you place a hold, a file may be in the middle of being removed. The hold was **not** placed | Try again later, and check that the hold is in the list |

Under an **Entire organization** hold, removing a knowledge source or a custom record is refused too. So is withdrawing consent for a meeting, because that removes its notes. The product does not name the hold there. You see only a general error, such as **Something went wrong on our side. Please try again.**
