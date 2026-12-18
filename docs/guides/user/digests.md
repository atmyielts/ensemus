---
title: Your digests
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/digests/page.tsx, apps/web/src/server/digest-actions.ts, packages/application/src/digests.ts, packages/domain/src/digests.ts, packages/database/migrations/0909_digest_subscriptions.sql]
tests: []
---

# Your digests

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can get a summary of what waits for you, every day or once a week, at the hour you choose.

## Turn on a digest

1. On **Work**, follow **Automation** at the bottom of the page, then **Open your digests**.
2. Choose **By email** or **On Telegram**. Telegram appears once you have linked a chat on your alerts page.
3. Choose how often, the day for a weekly one, the hour and your time zone.
4. Press **Turn on**.

## What a digest says

- **On Telegram:** how many decisions wait for you, how much of your work is overdue or due soon, and how many notices you have not read, with a link to your inbox. It never says what the things are.
- **By email:** that your digest is ready, with a link to your inbox. Your email choices on **Notifications** apply.

Press **Turn off** to stop it.
