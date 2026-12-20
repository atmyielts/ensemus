---
title: Retention
audience: user
area: admin
tickets: [LIFE-02]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/account/retention/page.tsx, apps/web/src/app/o/[organizationId]/account/retention/rule-form.tsx, apps/web/src/server/lifecycle-actions.ts, apps/web/src/lib/account-destinations.ts, apps/web/src/lib/messages.ts, packages/application/src/saas/retention.ts, packages/application/src/saas/retention-authority.ts, packages/application/src/artifacts.ts, packages/contracts/src/saas.ts, packages/domain/src/policy.ts, packages/saas/src/lifecycle.ts, packages/workflows/src/retention-activities.ts, packages/workflows/src/retention-workflow.ts, packages/workflows/src/saas-schemas.ts, workers/workflow/src/dispatcher.ts, workers/workflow/src/saas-ports.ts, tests/integration/saas-retention.test.ts, tests/integration/work-comments.test.ts, packages/saas/src/lifecycle.test.ts, tests/stack/saas-lifecycle-api.test.ts, tests/browser/specs/lifecycle.spec.ts]
tests: [tests/integration/saas-retention.test.ts, tests/integration/work-comments.test.ts, packages/saas/src/lifecycle.test.ts, tests/stack/saas-lifecycle-api.test.ts, tests/browser/specs/lifecycle.spec.ts]
---

# Retention

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A retention rule says how many days to keep something before Ensemus deletes it. With no rule, nothing is deleted because of its age. Ensemus suggests no number of days, because that is for your own policy to decide.

**Today a rule deletes only files and comments on work.** You can save rules for other kinds of data, but nothing acts on them yet.

Owners and admins can see and set rules. Members cannot.

## Set a rule

**There is no preview, no confirmation step and no undo.** Saving a short period can permanently delete old files. The first check can come at any time in about the next six hours, so do not count on having time to correct a mistake. Check the number, and who approved it, before you save. If some records have to be kept, ask an owner to place a [legal hold](legal-hold.md) first.

1. Open **Account and support**, then **Data retention**.
2. Under **Set a rule**, choose **files and comments on work** in **Data category**.
3. Choose a **Classification**. **All classifications without their own rule** covers every sensitivity that has no rule of its own.
4. Enter **Retention period in days**, from 1 to 36500. Leave it empty to keep everything.
5. Fill in **Sign-off reference** with the policy or agreement that approved this period. Give a reference, not its text.
6. Press **Save retention rule**.

The new rule replaces the earlier one for the same category and classification. It appears under **Current rules**, where files and comments are called **raw files**.

A rule for one sensitivity wins over the general rule. So you can delete most files after a set time, and keep **confidential** ones by giving them their own rule with no number.

There is no button to delete a rule. To stop one, save it again for the same category and classification with the number of days left empty.

## What happens next

Once you have saved a rule, Ensemus checks about every six hours. This is called a sweep.

- Days are counted from when the file was added or the comment was posted, not from when the work was finished.
- A file goes by its own sensitivity. A comment goes by the sensitivity of its work.
- The status of the work makes no difference. Files on finished work are deleted too.
- A deleted file disappears for everyone straight away, and its stored contents are cleared afterwards. [What happens to deleted content](deleted-content.md) explains what people then see.
- One sweep handles up to 100 files and comments, so a large backlog takes many sweeps.
- A legal hold always wins. Held files and comments are skipped and counted.

## Read the recent sweeps

**Recent sweeps** shows the last 20 results, with how many records were removed and how many were held.

| You see | What it means |
|---|---|
| **Page completed** | The sweep did its share. It may have had nothing to remove |
| **Held records preserved** | Some records were due, and a legal hold kept them |
| **Retained indefinitely** | The rule has no number of days, so nothing was removed |
| **Source is not connected** | Nothing deletes this kind of data yet, so the rule has no effect |
| **Retained by another mechanism** | Audit logs and transaction records are not deleted by these rules |
| **Sweep needs attention** | Something could not be removed. The next sweeps try again. If it keeps appearing, ask for [support](support.md) |

## What it cannot do

- **It does not delete other kinds of data.** Rules for **work unit history**, **search indexes**, **derived embeddings**, **model outputs**, **operational traces** and **temporary debug captures** can be saved, and delete nothing today.
- **It does not delete the work itself,** or clients, projects, people, meetings, custom records or knowledge sources.
- **It does not reach outside Ensemus.** Copies people downloaded and records in your connected tools stay.
- **It does not decide how long backups last.** Ask whoever runs your deployment.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| Please check the details and try again. | The number is not a whole number from 1 to 36500, or you gave a number for **audit logs** or **transaction records** | Correct it, or leave the number empty |
| A retention period needs to say who approved it. | **Sign-off reference** has no words in it | Add the reference |
| **Page not found** | You are not an owner or admin here | Ask an owner or admin |
