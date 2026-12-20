---
title: Example tasks for assistants
audience: user
area: agents
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/examples/page.tsx, apps/web/src/app/o/[organizationId]/automation/examples/[draftId]/page.tsx, apps/web/src/server/assistant-example-actions.ts, packages/application/src/assistant-examples.ts, packages/domain/src/assistant-examples.ts, packages/database/migrations/0904_assistant_examples.sql]
tests: []
---

# Example tasks for assistants

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Owners and admins can save example tasks for an assistant draft, and check before publishing whether a change makes each one better or worse.

## Save an example

1. On **Work**, follow **Automation** at the bottom of the page, then **Open example tasks**.
2. Pick the assistant draft.
3. In **New example**, give it a name and describe the task.
4. Choose the steps the task takes, and the kind of data each step touches.
5. Say whether it should go through or be stopped, and press **Save example**.

## Check the examples

Press **Check every example now**. Within a minute or so, each example shows whether it went as expected, and whether that is better, worse or the same as the version published now.

## What a check shows

A check shows what the assistant is allowed to do for each task: its tools, the data it may use, its limits and the approvals it needs. No model is called, so it does not judge the quality of the assistant's words. The checks required to publish still run as before.
