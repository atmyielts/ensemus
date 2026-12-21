---
title: Your Home page
audience: user
area: start
tickets: [UX-12]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/page.tsx, apps/web/src/lib/work-view.ts, apps/web/src/components/ui.tsx, packages/application/src/work.ts, packages/application/src/approvals.ts, packages/domain/src/work-unit.ts, tests/stack/pages.test.ts, apps/web/src/lib/decision-view.ts, apps/web/src/components/home/news.tsx, packages/application/src/product/pulse.ts, apps/web/src/components/pulse/view.tsx, apps/web/src/components/live-workspace.tsx, packages/application/src/live.ts]
tests: []
---

# Your Home page

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Home** opens on a page headed **My work**. It has three tabs, **Assigned to you**, **Needs attention** and **Reviews**, each with a number. Below the first, **Since you were last here** says what is new. Press **New work** to start something. See [Work Units](work-units.md).

This is the standard Home. To arrange it your way, press **Customize**. See [Your own Home and pages](pages.md).

## What you will see

### Reviews

**Your decisions** lists each approval, and any other decision, that is waiting for you. An approval shows **Decide by** and a date. Select one to decide it. When nothing is waiting, the tab says **No reviews waiting**. See [Approvals](approvals.md).

### Needs attention

The decisions waiting for you, then work you own or are on that is blocked or failed, or whose due date has passed. Work is grouped by status, and failed work is under **Needs another look**. Each line shows the due date if there is one. Work due today is not late until that day is over, in UTC.

The tab is always there. When it is empty, it says **Nothing needs your attention**. If it says **More work is available.**, choose **Open all work**.

### Assigned to you

Your open work, including anything that also needs attention, grouped by status. In each group, what is due soonest comes first, and work with no due date comes last. Select a line to see a preview, then **Open work details** to open the work.

| You see | What it means |
|---|---|
| You are not on any open work. Add the first thing you need to do. | You own nothing open and are on nothing open. **New work** adds some, and **Write it in your own words** does it from a sentence |
| Nothing needs your attention | No decision is waiting for you, and none of your work is late, blocked or failed |
| More work is available. | The list is not complete. **Open all work** shows the rest |
| Nothing new since, with a date and time | Since your last visit, nothing has been handed to you and no assistant you started has finished. None is waiting for you, and there is nothing to show under **Across the company** |

## What it will not do

- The work in its tabs is only work you own or are on. Other work you are allowed to see is under **Work**, then **All work**, and **Across the company** can name some of it.
- It does not show **Done** or **Stopped** work. Find those under **Work**, then **All work**, with the **Status** filter.
- It does not show everything that is going wrong. **Across the company** names at most three things, and **Open Company Pulse** shows the rest.
- It does not follow everything. It updates by itself when something of yours changes. Reload it to see changes to work you are not on. See [Live status and reconnecting](live-status.md).

## When it refuses

Home itself refuses nothing. A line can lead somewhere that does.

| You see | What it means | What to do |
|---|---|---|
| Page not found. This page does not exist, or you do not have access to it. | You lost access to that work, or to the organization, since the page was loaded | Reload **Home**, or ask an owner or admin |

## What another organization can see

Nothing on this page. Your **Home** in one organization lists only that organization's work and approvals, and another organization cannot see it.
