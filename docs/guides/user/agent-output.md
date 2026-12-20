---
title: Checking and accepting agent output
audience: user
area: agents
tickets: [AGENT-07]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/page.tsx, apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/run-view.ts, packages/application/src/ai/runs.ts, packages/domain/src/agent-draft.ts, docs/00-foundation/adr/ADR-041-guided-assistant-results.md, packages/agent-runtime/src/reducer.ts, packages/application/src/work.ts, packages/domain/src/work-unit.ts, apps/web/src/lib/work-view.ts]
tests: []
---

# Checking and accepting agent output

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Open a piece of work, then its assistant activity, to see how a run ended.

## How a run ends

| Status | Means |
|---|---|
| **Finished** | It gave an answer, the answer named at least one work item or file it really read, or a draft file it saved lists its sources, and nothing it tried was refused |
| **Outcome unknown** | One of those was missing, or something it did outside Ensemus could not be confirmed. Check before relying on it or trying again |

**Finished** does not mean the result is right. It means the checks above passed.

## Where the result is

What a run read and wrote is deleted when it ends. A draft file it saved stays with the work's files, and the run page links there. An assistant that may not save draft files leaves nothing to read, and Automation Studio warns about that.

## Accepting it

A run never marks work as done. When it ends as **Finished** or **Outcome unknown**, the work waits to be checked. A person reads the result, then marks the work done or moves it back to in progress. Another run can start once the work is back in progress. If it ends any other way, the work usually shows **Failed**. Open the work, say why it is worth trying again and press **Try again**. Then another run can start.
