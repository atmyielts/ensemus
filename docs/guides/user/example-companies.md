---
title: Example companies
audience: user
area: start
tickets: [UX-11]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/get-started/examples/page.tsx, apps/web/src/server/starter-actions.ts, packages/application/src/starters.ts, packages/domain/src/starters.ts, packages/database/migrations/0866_starter_sets.sql, apps/web/src/components/navigation-model.ts, apps/web/src/app/o/[organizationId]/get-started/page.tsx, packages/domain/src/policy.ts, packages/domain/src/work-unit.ts]
tests: []
---

# Example companies

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

An empty organization is hard to picture. An example company fills it with made-up clients, a project and work, so you can see how lists, due dates and reviews look before you add your own.

## Add one

1. Open **Administration**, then **Company setup**. At the bottom, choose **Add an example company to see how it looks**. Owners and admins see the link.
2. Pick **Marketing agency**, **Clinic** or **Online shop**, and press **Add this example**.

Each adds one or two clients, one project and four pieces of work, due over the next two weeks. Every name starts with "Example". The clinic example holds no patient data. Nothing is sent to anyone, no assistant runs, and nobody gets new access.

You can add each kind once at a time.

## Remove one

Press **Remove** beside an example you added, tick the box and confirm. Its open work is cancelled and its project and clients are archived, following the same rules as doing that yourself. Nothing is deleted, and work someone has completed stays completed.

If the usual rules refuse a change (for example, work that is **Checking** or **Failed** cannot be stopped directly), that item is left as it was and the page says how many. Sort those out, then remove the example again.
