---
title: Assistants
audience: user
area: agents
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/assistants/page.tsx, apps/web/src/app/o/[organizationId]/assistants/[runId]/page.tsx, apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/page.tsx, packages/application/src/product/assistants.ts, packages/application/src/ai/run-control.ts, packages/domain/src/policy.ts, apps/web/src/components/navigation-model.ts]
tests: []
---

# Assistants

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Assistant work** lists the runs started on your behalf, those still going and those that have ended. Each opens a page with its steps, and a way to stop it while it runs.

## Starting one

Owners and admins can start one. Open a piece of work, then its assistant activity, choose a published assistant and press **Start a run**. It works with your access and no more.

Before you start, the page says if nothing can run yet: when no AI model is turned on, or no spending limit is set for this month. A spending limit is set per month, so a new month needs one too.

While a run is going, the work cannot take another. After it ends, see [Checking and accepting agent output](agent-output.md).
