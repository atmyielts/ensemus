---
title: Client portal
audience: user
area: clients
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/portal/page.tsx, apps/web/src/app/portal/[token]/page.tsx, apps/web/src/components/automation/portal-link-form.tsx, apps/web/src/server/portal-actions.ts, packages/application/src/client-portal.ts, packages/database/migrations/0911_client_portal.sql, packages/database/migrations/0919_public_doors.sql]
tests: []
---

# Client portal

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can let a client see the work you share with them, and talk about it, without making them a member.

## Share work with a client

1. On **Work**, follow **Automation** at the bottom of the page, then **Open client portal**.
2. Under **Shared work**, enter the work's ID and press **Share with its client**. The work must be in one of the client's projects, and public or internal.

The client sees its title, status and due date, kept up to date. Never internal comments, files or confidential work.

## Give a contact a link

1. Under **New link**, choose the client and type the contact's name.
2. Press **Make link**, and send the link to the contact. It is shown only once and works for 90 days.

Press **Revoke** to stop a link at once. If Ensemus is restored from a backup, every link is revoked, so make new ones.

## Talk with the client

The client comments on their page. The work's owner gets a notice. Reply under the work in **Shared work**.
