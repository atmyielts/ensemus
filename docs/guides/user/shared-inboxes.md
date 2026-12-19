---
title: Shared inboxes
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/inboxes/page.tsx, apps/web/src/components/automation/inbox-setup.tsx, apps/web/src/server/shared-inbox-actions.ts, apps/web/src/server/inbox-intake.ts, packages/application/src/shared-inboxes.ts, packages/application/src/shared-inbox-triage.ts, packages/domain/src/inbox-triage.ts, packages/database/migrations/0902_shared_inboxes.sql]
tests: []
---

# Shared inboxes

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Mail to a shared address, such as your support address, becomes work. A reply is drafted for a second person to approve, and nothing is sent until they do.

## Set up a shared inbox (owners and admins)

1. On **Work**, follow **Automation** at the bottom of the page, then **Open shared inboxes**.
2. Fill in **New shared inbox**: its name, the address people write to, and who it files work as.
3. To get drafted replies, also pick who approves replies and the email connection they go out through.
4. Press **Set up inbox**, and copy the forwarding address it shows. It is shown only once.
5. In your mail service, forward each message to that address as JSON with `from`, `name`, `subject`, `text` and `message_id`.

## What happens to each message

- Within a minute or so, it becomes work, titled by its kind: invoice, order, complaint, question or email. Urgent mail starts with `!`.
- The work holds who wrote and what they wrote.
- If replies are on, a short reply in the sender's language waits for the approver. They can change it before approving, as with any email.
- Your company's email rules hear of it.

## Pause or remove an inbox

Press **Pause** or **Remove**. Removing it stops its forwarding address and deletes the mail kept there. Work it filed stays.
