---
title: Handoffs between assistants
audience: user
area: agents
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/handoffs/page.tsx, apps/web/src/server/handoff-actions.ts, packages/application/src/assistant-handoffs.ts, packages/database/migrations/0907_assistant_handoffs.sql]
tests: []
---

# Handoffs between assistants

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

When one assistant finishes some work, the person who started it can hand the work to the next assistant.

## Plan a handoff (owners and admins)

1. On **Work**, follow **Automation** at the bottom of the page, then **Open handoffs between assistants**.
2. In **New handoff**, choose the assistant that finishes first and the one that takes over.
3. Press **Save handoff**.

## When work is offered to you

You get a notice when an assistant you started has finished and the next one is ready. On the handoffs page, press **Start** to hand it on, or **Not now**.

Starting it is the same as starting any assistant: it must be published, you must be allowed to run it, and every step it takes needs the usual approvals.
