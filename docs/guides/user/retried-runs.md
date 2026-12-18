---
title: Retried runs
audience: user
area: agents
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/retries/page.tsx, packages/application/src/run-retries.ts, packages/application/src/ai/run-control.ts, packages/database/migrations/0910_run_retries.sql]
tests: [packages/application/src/run-retries.test.ts]
---

# Retried runs

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

When an assistant run stops because the model could not be reached, no worker was free, or it was left unfinished, Ensemus tries it again for you.

## How it works

- It tries again after five minutes, and once more after twenty if it stops the same way.
- It runs as you, with your access, within your company's budget, and the same approvals apply.
- It never retries a run that was refused, stopped by a person, or ran out of budget.
- You get one notice when it finishes, or when Ensemus stops trying.

## See what was retried

On **Work**, follow **Automation** at the bottom of the page, then **Open retried runs**.
