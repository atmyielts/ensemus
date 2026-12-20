---
title: Exporting your organization
audience: user
area: admin
tickets: [COMM-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/account/exports/page.tsx, apps/web/src/app/o/[organizationId]/data/page.tsx, apps/web/src/app/o/[organizationId]/data/work/page.tsx, apps/web/src/app/o/[organizationId]/data/definitions/page.tsx, apps/web/src/components/export-request-form.tsx, apps/web/src/components/export-list.tsx, apps/web/src/components/import-summary.tsx, apps/web/src/components/import-people.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/server/sovereign-actions.ts, apps/web/src/lib/messages.ts, packages/application/src/saas/exports.ts, packages/application/src/portability-export.ts, packages/application/src/portability-epoch.ts, packages/application/src/portability-import.ts, packages/domain/src/portability.ts, packages/domain/src/policy.ts, packages/config/src/sovereign.ts, packages/database/migrations/0303_export_revocation_epoch.sql, docs/05-operations/sovereign/archive-format.md, workers/workflow/src/tools/recipient-key.ts, tests/integration/organization-export.test.ts, tests/integration/account-exports.test.ts, tests/integration/portability-export-race.test.ts, tests/integration/organization-import.test.ts, tests/browser/specs/data-portability.spec.ts, tests/browser/specs/account-exports.spec.ts]
tests: [tests/integration/organization-export.test.ts, tests/integration/account-exports.test.ts, tests/integration/portability-export-race.test.ts, tests/integration/organization-import.test.ts, tests/browser/specs/data-portability.spec.ts, tests/browser/specs/account-exports.spec.ts]
---

# Exporting your organization

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

An export is one encrypted file, called an archive, with a copy of most of what your organization holds. You can keep it, or bring it into a new, empty Ensemus organization. Making one deletes nothing.

## Who can use it

Only an owner can ask for an export or download one. There are two ways in, and they show the same exports:

- **Account and support**, then **Export your data**. This one also works while your organization is suspended or leaving.
- **Administration**, then **Export and import**. This one also has the import.

## Get a key first

The archive is sealed to a key you hold. The key has two halves. You paste the public half into Ensemus. The private half stays with you, and only it can open the archive.

Two small tools come with Ensemus: recipient-key makes the keys, and open-archive opens the archive. They run in a command window and need Node, a free program. Ask whoever runs Ensemus for you for both, and a technical colleague for help.

**Keep the private key somewhere safe.** If you lose it, nobody can open the archive, and Ensemus has no copy of it.

## Ask for an export

1. Paste your key into **Public key**, and choose **Ask for an export**.
2. Wait. It runs in the background, one at a time. You get a notification when it is ready.
3. Refresh the page. Under **Your exports**, it should say **Ready**.
4. Choose **Download archive** soon.

**Download it promptly, and at a quiet time.** The archive is removed from storage after 24 hours, unless whoever runs Ensemus chose a different time. It also stops being downloadable as soon as certain things change: new work or files, a deletion, or a change to members, teams, connections or who can see something. Then ask for a new one.

| Status | What it means |
|---|---|
| **Waiting to start** or **In progress** | Not ready yet |
| **Ready** | Made. If there is no download button, the line below says why |
| **Failed** | It stopped. The line below says why |
| **Removed** | The file is gone from storage. The record of it stays |

## What is in it

The archive holds work, comments, files, clients, projects, people’s names and email addresses, teams, uploaded knowledge documents, custom records, assistants’ settings, the history of decisions, and a shortened form of the audit log.

Some things are left out on purpose:

- **Restricted work, files and clients.** Each export shows under **Left out** how many. Ask the people on that work to copy what they need.
- **Passwords, keys and other credentials.** Connections are listed, without what signs them in.
- **Private assistant material**, such as messages to an assistant and the answers people got from company knowledge.
- **Invoices, credits and support tickets.** Note what you need from those pages yourself.
- **Search indexes**, notifications and invitations.

Most of it is made for computers to read, not for browsing. Plan for some technical help.

## Bring an archive into a new organization

1. Create a new organization. It has to hold no work, clients, projects, teams, files or other members, and it can take only one archive.
2. Open **Administration**, then **Export and import**. Open **Take an archive into this organization**, tick the box, and choose **Get this organization ready**.
3. Give the two references on the page to whoever runs Ensemus. They bring the archive in with a command, on a machine that has the private key. This page cannot upload an archive.
4. Read the **Warnings** when it is done.
5. Invite your people as usual. Then, under **People from the archive**, choose **Link** beside each one to give them back what they owned.

Nothing starts by itself. Work that was moving arrives as blocked, connections need to be set up again, and approvals arrive only as history. Imported settings wait for review, and some files wait under **Files awaiting review**.

## When it refuses

| What you see | What to do |
|---|---|
| **Only an owner can do this** | You are an admin. Ask an owner |
| **An export of this organization is already running. Wait for it to finish.** | Wait, then try again |
| **That looks like a private key, so it was not used or kept.** | Paste the public half. If the private one has been anywhere else, make a new pair |
| **Please check the details and try again.** | The key is not the right kind. Copy the whole public key again |
| **Data or access changed after this export started, so this copy can no longer be downloaded.** | Ask for a new export |
