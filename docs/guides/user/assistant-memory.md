---
title: Assistant memory
audience: user
area: knowledge
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/memory/page.tsx, apps/web/src/server/assistant-memory-actions.ts, packages/application/src/assistant-memory.ts, packages/database/migrations/0906_memory_forget_requests.sql]
tests: []
---

# Assistant memory

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Assistants remember your company's verified facts, and nothing else. People propose facts and review them in Knowledge. Owners and admins can see that memory in one place and have a fact forgotten.

## See what assistants are given

On **Work**, follow **Automation** at the bottom of the page, then **Open assistant memory**.

## Have a fact forgotten

1. Find the fact and press **Forget**.
2. Say why, and confirm.

Within a minute or so the fact is deleted, and assistants are no longer given it. This cannot be undone.

## When a fact is not forgotten

The page says why. A legal hold keeps a fact until the hold ends. A fact that a newer fact replaced stays while the newer one points to it.
