---
title: What agents may do, and approvals
audience: user
area: agents
tickets: [AGENT-03, AGENT-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/page.tsx, apps/web/src/app/o/[organizationId]/approvals/[approvalId]/page.tsx, apps/web/src/components/studio/agent-form.tsx, apps/web/src/components/studio/tool-words.ts, packages/application/src/ai/tool-approvals.ts, packages/application/src/ai/timeline.ts, packages/application/src/suite-connections.ts, packages/agent-runtime/src/context/tools.ts, docs/00-foundation/adr/ADR-041-guided-assistant-results.md]
tests: []
---

# What agents may do, and approvals

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

An assistant may use only the abilities ticked when it was set up in Automation Studio, and only with the access of the person who started it. It cannot give itself more.

## Abilities

| Ability | What it does |
|---|---|
| **Can read the work it is given** | Reads that work's title, details and progress |
| **Can read attached files** | Reads the text of files attached to that work |
| **Can prepare draft files** | Saves a draft file on the work. New assistants start with this ticked, because a run's own answer is deleted when the run ends |
| **Can propose emails** | Writes an exact email for a person to approve. It never sends one itself |

Proposing an email needs one of your organization's email connections. The assistant is told which ones it may use and the address each sends from. It is never told a password or key.

## Approvals

When an assistant proposes an email, its run waits. The run page says **Waiting for approval** and links to the approval.

The person asked is the work's accountable owner. If that is the person who started the run, or they cannot do it, another owner or admin who can see the work is asked. Nobody approves their own run's action.

The approval shows exactly what would be sent. Nothing goes out unless that person approves it. Once it is sent, the run carries on.

## What it cannot do

- It cannot send anything without a person's approval.
- If anything it tried was refused, its run does not end as **Finished**. See [Checking and accepting agent output](agent-output.md).
