---
title: Closing your account
audience: user
area: admin
tickets: [LIFE-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/account/page.tsx, apps/web/src/app/o/[organizationId]/account/leave/page.tsx, apps/web/src/app/o/[organizationId]/account/leave/request-form.tsx, apps/web/src/app/o/[organizationId]/account/confirm/page.tsx, apps/web/src/server/offboarding-actions.ts, apps/web/src/server/offboarding-bindings.ts, apps/web/src/server/tenant.ts, apps/web/src/lib/account-destinations.ts, apps/web/src/lib/account-reasons.ts, apps/web/src/components/account-action-notice.tsx, apps/web/src/lib/messages.ts, packages/application/src/saas/offboarding.ts, packages/application/src/saas/standing.ts, packages/saas/src/offboarding.ts, packages/database/src/tenant.ts, packages/domain/src/policy.ts, packages/domain/src/product-policy.ts, workers/workflow/src/ops-erase.ts, workers/workflow/src/saas-ports.ts, tests/integration/saas-offboarding.test.ts, tests/integration/saas-erasure.test.ts, tests/integration/offboarding-connections.test.ts, tests/stack/saas-offboarding.test.ts, tests/browser/specs/offboarding.spec.ts]
tests: [tests/integration/saas-offboarding.test.ts, tests/integration/saas-erasure.test.ts, tests/integration/offboarding-connections.test.ts, tests/stack/saas-offboarding.test.ts, tests/browser/specs/offboarding.spec.ts]
---

# Closing your account

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

An owner can ask to close the whole organization. The request stops work, and deletes nothing. Whoever runs Ensemus for you erases the data later, as a separate step that this page cannot start.

**No page deletes your own personal sign-in.** To stop one person using an organization, an owner or admin can disable them: see [People and teams](people-and-teams.md).

## Who can do it

Only an owner. Open **Account and support**, then **Leave Ensemus**. Anyone else who opens the page sees **Page not found**.

## Before you ask

- **Take a copy of your data.** Choose **Prepare your data export**, and download the archive when it is ready. Do not leave this until the end: when connections are revoked, an archive made earlier can no longer be downloaded. See [Exporting your organization](exporting-your-organization.md).
- **Cancel your plan, if you pay for one.** Asking to leave does not cancel it. The steps are in the guide [Plans and AI credits](plans-and-credits.md). Ensemus Sovereign has no plans to cancel.
- **Tell people.** Everyone loses the workspace as soon as you ask.

## Ask to leave

1. Under **Request offboarding**, type your **Organization name** exactly as shown.
2. Tick the box. It says new work will stop and that the request does not erase data automatically.
3. Choose **Request offboarding**.

If your organization asks for a code for administrative changes, you may be asked to confirm it is you. Choose **Confirm your identity in another tab**, enter your code there, then come back and send the request again.

The change is immediate. Work and assistants pause. Anyone who opens the workspace is sent to the **Account** page, which says **Your organization is leaving**. Billing, support and export stay open to the people who could use them before. Every owner gets a notification.

## What happens next

| What the page says | What it means |
|---|---|
| **Request recorded** | Your request has been saved |
| **Export offered** | Owners have been reminded to take their export |
| **Contractual transition** | Waiting for the end date. Whoever runs Ensemus enters it from your agreement. No date is set by itself |
| **Ending work and connections** | The date has passed. Connections are revoked, and running work is cancelled |
| **Waiting for the data to be erased** | Everything is ready for whoever runs Ensemus to start |
| **Erasure in progress** | Erasing has started. It can no longer be cancelled |

Three things hold up the erasure. The page counts only the first two.

- **An active legal hold.** It has to be released first: see [Legal hold](legal-hold.md).
- **An action or payment with an unknown result.** It has to be settled.
- **Records that cannot be erased yet.** Erasing cannot start yet if you ever shared with another organization, published in the skill marketplace, or ran a skill’s code in the test sandbox. The same goes for a marketplace skill that is still installed. Ask whoever runs Ensemus what this means for you.

There is no fixed number of days. Contact support if the page stays on one step for longer than you expect.

## Change your mind

1. Open **Cancel offboarding** on the same page.
2. Choose a reason, tick the box, and choose **Cancel offboarding**.

Your organization goes back to the standing it had before. Connections already revoked stay revoked, and work already cancelled stays cancelled, so set those up again yourself.

You can do this until erasing begins. After that you see **Erasing the data has started, so closing down can no longer be cancelled.** This can happen while the page still says **Waiting for the data to be erased**, because erasing begins with a few records first.

## What is erased, and what is kept

Erasing removes your organization’s work, files, knowledge, support tickets, connections and memberships from the running system. It cannot be undone.

Some things are kept:

- Invoices, payments, billing details and the record of usage.
- The audit log and other security records, and the record of what was deleted.
- Your organization’s name, and people’s sign-in accounts.
- Backups, until they expire on their own schedule.

Exports you downloaded are yours, and are not affected.

**Ask for the report in advance.** Once the data is erased, nobody can open the organization, and that includes owners, this page and its report. Ensemus does not send the report to you. Whoever runs Ensemus gets it as a file, so agree early that they will pass it on.

## When it refuses

- **That does not match this organization’s name. Type the name exactly as shown.** Nothing changed. Check capitals and spaces.
- **Someone else changed this first. Check the latest version and try again.** The request moved on while you were reading. Reload the page.
