---
title: What assistants did
audience: user
area: agents
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/assistants/value/page.tsx, apps/web/src/app/o/[organizationId]/assistants/page.tsx, packages/application/src/ai/value-report.ts, packages/agent-runtime/src/reducer.ts]
tests: []
---

# What assistants did

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A monthly page for people who publish assistants: what each assistant did, what it cost and how often people turned it down.

## Where it is

In the menu, open **Assistants**. At the bottom, choose **What assistants did this month**. Owners and admins see the link. Use **Month before** and **Month after** to move between months.

## What it counts

Runs an assistant started in that month (in UTC), on work you can see. A helper run that an assistant started for itself counts as part of its parent run.

- **Finished**: ended with an answer that passed its checks.
- **Not confirmed**: ended with an answer its checks could not confirm, or with something done outside Ensemus that could not be confirmed.
- **Stopped by a person**: someone pressed stop.
- **Ended otherwise**: failed, ran out of budget or time, or a rule refused it.
- **Still going**: not ended yet.
- **Approvals asked** and **Turned down**: requests that needed someone's approval, and how many were refused.
- **Work since completed**: runs whose piece of work a person has since marked complete. It does not mean the assistant did all of that work.
- **Recorded cost**: what the run recorded. It can be an estimate, not a bill.

## What it does not do

It reports facts from the records and nothing else. It scores no person or assistant, and it does not guess why a run ended as it did. Runs on work you cannot see are not counted, so two people can see different numbers.
