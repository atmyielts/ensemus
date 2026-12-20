---
title: Ask an assistant
audience: user
area: agents
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/work/[workUnitId]/chat/page.tsx, apps/web/src/app/o/[organizationId]/work/[workUnitId]/chat/actions.ts, packages/application/src/ai/chat.ts, packages/application/src/ai/run-control.ts, packages/application/src/ai/context-source.ts, packages/agent-runtime/src/context/template.ts, packages/database/migrations/0865_run_messages.sql, packages/application/src/ai/runs.ts, packages/domain/src/policy.ts]
tests: []
---

# Ask an assistant

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can tell an assistant what you need on a piece of work, in your own words, and send it more messages afterwards.

## Where it is

Open a piece of work, then **Assistant activity**. At the bottom, choose **Tell an assistant what you need, in your own words**.

## How it works

- Each message you send starts a run of the assistant you choose, on that work. It works the same way as **Start a run**: the same access, limits, budget and approvals.
- The assistant reads your message, and your earlier messages on the same work, up to the last ten. The newest is the one it answers.
- One assistant works on a piece of work at a time. Wait for it to finish, then open the work and press **Back to in progress** before you send the next message. If the work shows **Failed**, say why it is worth trying again and press **Try again** instead.
- The assistant cannot stop and ask you a question halfway. If it needs more from you, send another message.

## Where the answer is

An assistant's answer is what it saves to the work's files. Each of your messages shows the files its run saved and links to **What it did**. What the model wrote along the way is deleted when the run ends, so an assistant that is not allowed to save a draft file leaves nothing to read.

## Who sees your messages

You, and your company's owners and admins, on work they can open. Each time one of them opens your conversation, it is recorded in the audit log. Messages you sent before this was introduced stay yours alone. An assistant reads them only on runs you start on that work. Other people's comments on the work are never given to an assistant.

## What you need

- You have to be an owner or admin, and able to see the work. Anyone else can ask [their own assistant](my-assistant.md).
- The work has to be in progress or not started yet, as for any run.
- At least one published assistant.

Messages are plain text, up to 4,000 characters.
