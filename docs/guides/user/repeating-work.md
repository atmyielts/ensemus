---
title: Repeating work
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/work/repeating/page.tsx, apps/web/src/app/o/[organizationId]/work/repeating/new/page.tsx, apps/web/src/app/o/[organizationId]/work/repeating/[scheduleId]/page.tsx, apps/web/src/app/o/[organizationId]/work/repeating/[scheduleId]/change/page.tsx, apps/web/src/app/api/v1/organizations/[organizationId]/work-schedules/route.ts, apps/web/src/components/work/schedule-form.tsx, apps/web/src/server/work-schedule-actions.ts, packages/application/src/work-schedules.ts, packages/application/src/work-schedule-due.ts, packages/domain/src/recurrence.ts, packages/database/migrations/0860_work_schedules.sql, packages/database/migrations/0861_scheduled_assistant_runs.sql, apps/web/src/app/o/[organizationId]/work/new/page.tsx, apps/web/src/app/o/[organizationId]/work/page.tsx]
tests: []
---

# Repeating work

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Some work comes round again, such as a report every Monday. Set it up once, and Ensemus creates the work for you each time.

## Set it up

Open **Work**, press **New work**, then follow **Set up repeating work** below the form.

| Field | What to put |
|---|---|
| **What should be true each time?** | The title every piece of work gets |
| **Pattern** and **How often** | By day, week or month, and a number: 1 is every one, 2 is every second one, and so on |
| **On these days** | For a weekly pattern. Choose at least one |
| **Day of the month** | For a monthly pattern. A shorter month uses its last day |
| **Time** and **Time zone** | A clock time, and the place whose clock shows it |
| **Starts on** | It never falls before this date |
| **Days until it is due** | Optional. 0 is the day the work appears |

The work appears within about 15 minutes of the time you chose. You are its owner, and you can hand it to someone else once it exists.

## Have an assistant start on it

If you may run assistants and one is published, the form offers **Assistant to start on it**. Each time the work appears, that assistant starts on it as you, with what you may do on that day. Its run shows on the work's assistant page, and the repeating work's page links to it.

If the assistant cannot start, for example because its version was withdrawn or no spending limit is set this month, the work is still created. You are told, the page says why, and it pauses until you resume it. Workflows cannot repeat yet.

When the clocks change, the time on the clock stays the same.

## See what it has done

To find it later, open **Work**, press **New work**, follow **Set up repeating work**, then press **Repeating work** at the top to see the list. Choose one there to open its own page. It shows the next three dates, and what the latest dates came to, with a link to each piece of work.

You see your own. Owners and admins see everyone's, except those for restricted work and those for projects they cannot see.

## Change, pause or end it

What you saved stays as it was. To change it, put a changed copy in its place.

1. Open its page and press **Copy and change**. The form is filled in from the old one.
2. Change what you need, and press **Save and end the old one**.

The new one starts and the old one ends in the same step, so no date is missed or made twice. Work already created stays. The copy belongs to whoever saves it, and it starts even if the old one was paused. An owner or admin who copies someone else's gets the work from then on.

- **Pause** stops it for now. Owners and admins can pause someone else's. Only the person it belongs to can start it again.
- **End it for good** cannot be undone. Work it already created stays.

## When it stops by itself

It acts as you, with what you may do on the day. If that no longer works, it creates nothing, pauses, and sends you a notification. The page says why. This happens when its project has been archived, or when you can no longer open that project.

If the person it belongs to has left, the company's owners are notified. They are not told about one for restricted work.

If Ensemus was not running for a while, or your company was suspended, only the latest missed date is made up. The page counts the others.

## What it cannot do yet

It creates work, and can start an assistant on it. It cannot start a workflow. You can also set it up from your own code. See [The public API](public-api.md).
