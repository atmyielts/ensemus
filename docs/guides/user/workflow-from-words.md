---
title: Describe a workflow in your own words
audience: user
area: agents
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/studio/workflows/describe/page.tsx, apps/web/src/app/o/[organizationId]/studio/workflows/describe/[workUnitId]/page.tsx, apps/web/src/app/o/[organizationId]/studio/workflows/describe/actions.ts, packages/application/src/product/described-process.ts, packages/contracts/src/studio.ts, packages/application/src/ai/runs.ts, apps/web/src/app/o/[organizationId]/work/[workUnitId]/chat/page.tsx, packages/domain/src/product-policy.ts, packages/domain/src/policy.ts, packages/application/src/product/publish-reviews.ts, apps/web/src/app/o/[organizationId]/studio/page.tsx]
tests: [packages/application/src/product/described-process.test.ts]
---

# Describe a workflow in your own words

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Instead of placing every step by hand, you can say how a process goes and let an assistant draft the steps.

## Before you start

- You have to be an owner or admin.
- Someone who manages assistants has to have published one that can save draft files.

## Ask for a draft

1. In the menu, open **Automation**, then **Workflow drafts**.
2. Under the list, choose **Describe a workflow in your own words**.
3. Write how the process goes: who does what, who approves, and what proves it is done.
4. Choose the assistant and select **Ask for a draft**.

This makes a piece of work holding your description and starts the assistant on it. It works with your access, within the limits set when it was published, and the run counts toward your budget like any other.

## Use the draft

The page updates when the assistant has finished. For each file it saved, you see:

- the steps it drafted, in order
- anything the Studio will ask you to fix before the workflow can be rehearsed

Give the workflow a name and select **Use this draft**. You land on the new workflow draft, where you can change every step. It is rehearsed, reviewed and published like any workflow you build by hand.

## What it will not do

- It is asked to draft steps for people, approvals and checks only. Read the steps before you use the draft. If you want assistants or actions outside Ensemus in the workflow, add them yourself in the Studio.
- Nothing becomes a workflow until you select **Use this draft**.
- If the assistant saves no file, or a file that is not a workflow, the page says so. You can ask again. To tell it more from the work's messages, first open the work and press **Back to in progress**, or **Try again** if it shows **Failed**.
