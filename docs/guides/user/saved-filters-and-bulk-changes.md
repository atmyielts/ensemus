---
title: Saved filters and changing several at once
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/work/page.tsx, apps/web/src/app/o/[organizationId]/work/bulk/page.tsx, apps/web/src/components/work/saved-views.tsx, apps/web/src/lib/saved-view-query.ts, apps/web/src/server/saved-view-actions.ts, apps/web/src/server/bulk-work-actions.ts, packages/application/src/saved-views.ts, packages/application/src/work-bulk.ts, packages/database/migrations/0864_saved_work_views.sql, apps/web/src/components/work/board.tsx, apps/web/src/components/work/filters.tsx]
tests: []
---

# Saved filters and changing several at once

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

## Save a filter

1. Open **Work**, then **All work**. Filter the list the way you want it, and press **Filter**.
2. Under the list, in **Saved filters**, type a name and press **Save filter**.

Your saved filters are listed there by name. Press one to open the list filtered that way again. It shows the work as it is now, and only what you can see.

The **Board** and the **Calendar** are kept too, with or without a filter. A saved calendar opens on the current month. In an address, `?layout=table`, `board` or `calendar` opens the same three.

Saving under a name you already used replaces that filter. You can keep up to 20. To remove one, press **Remove** beside it. Only the filter goes; the work stays as it is.

Your saved filters are yours alone. Nobody else in your company sees them.

## Change several pieces of work at once

1. Open **Work**, then **All work**. Filter the list to the work you want to change.
2. Under the list, press **Change several of these at once**.
3. Tick the work to change. Only work you may change is listed.
4. Choose **Give it to** and a person, or **Set the due date** and a date. To take the due date away, tick **Clear it instead**.
5. Press **Change the ticked work**.

Each piece is changed on its own, with the same checks as on its own page. The page then says how many changed and how many were left as they were, and why the first was left. A piece is left as it was when, for example, someone changed it while you were choosing.

You can change up to 50 at a time. A status is still changed one piece at a time, on the work's own page or in the **Board** view, because finishing work needs its evidence.
