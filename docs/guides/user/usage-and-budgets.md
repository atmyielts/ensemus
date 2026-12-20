---
title: Usage and budgets
audience: user
area: agents
tickets: [MODEL-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/settings/budgets/page.tsx, apps/web/src/app/o/[organizationId]/settings/budgets/actions.ts, apps/web/src/app/api/v1/organizations/[organizationId]/budgets/route.ts, apps/web/src/app/api/v1/organizations/[organizationId]/usage/route.ts, apps/web/src/app/api/v1/organizations/[organizationId]/entitlements/route.ts, packages/application/src/ai/budget.ts, packages/application/src/ai/usage.ts, packages/commercial/src/index.ts, apps/web/src/lib/messages.ts, apps/web/src/components/navigation-model.ts, apps/web/src/app/o/[organizationId]/settings/page.tsx, apps/web/src/app/o/[organizationId]/not-found.tsx, workers/workflow/src/agent-composition.ts, apps/web/src/app/api/v1/organizations/[organizationId]/agent-runs/route.ts, packages/saas/src/entitlements.ts, packages/domain/src/policy.ts, apps/web/src/lib/reason-words.ts]
tests: []
---

# Usage and budgets

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Budgets and usage** shows what agents may spend, what they have spent, and why any were stopped. With no budget set, no agent can run. Nothing sets a budget for you.

The page is at `/settings/budgets` under your organization's address. To get there, open **Administration**, then **Budgets and usage**.

## Who can use it

Owners and admins can see the page and set budgets. Anyone else gets the same **Page not found** answer as for a page that does not exist.

## Set a budget

1. Under **Month**, pick the month and choose **Show month**. Months are in UTC, and it opens on the current month.
2. Under **Budgets for** that month, choose what it **Applies to**: **The whole company**, or one published version of an agent.
3. Type the **Limit in US dollars** and choose **Set budget**.

A budget covers one month, so a new month needs a new one. Setting it again replaces the limit, and what was already spent and held stays as it is. You can set a limit below what was spent: that stops new calls, and takes nothing back.

An agent version's budget sits inside the organization's. A call has to fit both.

## Read the usage

| What you see | What it means |
|---|---|
| **Spend** or **Estimated spend** | What the month's calls cost. It says **Estimated spend** when any of it is an estimate |
| **Held for work in progress** | Set aside for calls that have not finished, so two calls cannot both take the last of a budget |
| **Company limit** | The organization's budget for the month, or **Not set** |
| **Tokens sent and received** | Measured tokens in each direction |

**Estimates can run higher than the real bill.** They come from your rate cards, and a call whose answer was lost counts at the most it could have cost. So the figure may be higher than your provider's invoice. It leans that way on purpose: a budget may over-count a call, and must not forget one.

The spend and token figures stay at nothing until a model is called in that month. See [Agents and runs](agents-and-runs.md).

## Where the modes differ

| | Ensemus Cloud | Your own model provider, or your own deployment |
|---|---|---|
| **What your plan includes** | Nothing until your plan includes it. You will see **Nothing included yet**, and agents cannot run | On your own deployment, **Running assistants** and **Calling a model**. With your own model provider on Ensemus Cloud, what your plan includes |
| **The figures** | **Spend**, unless part of it is an estimate | Always estimates, with the line **Ensemus does not bill for this usage: the company behind your AI model does.** |

This page shows no prices. Under **What your plan includes** it shows **Credits left**, **Credits included each period** and **Active member limit**, or **Unavailable** where there is no figure to read.

## When it refuses

- **"No budget for this month".** This is the budget list being empty. Set one for the month.
- **"Please check the details and try again."** The limit has to be a plain number, with at most six decimal places and no currency sign. You also see this if the agent version belongs to another organization: you can only set a budget on your own.
- **"Page not found".** You are not an owner or admin, or your role changed. Ask one of them.

An agent can never set or raise a budget. Only a person can.

## Why assistants were stopped

This section lists the month's stops with the reason and a count of runs, and no content from the work. It separates three different answers, because each sends you somewhere else:

| What you see | The line under it | What to do |
|---|---|---|
| **Not included for this organization. This is about the account, not your rules.** | "Your plan does not include this." | Look at your account. On Ensemus Cloud without your own model provider, you also see this when there are too few credits left for the next model call, so check **Credits left** as well. Your policy did not cause this |
| **Stopped by a spending limit, or by an AI model with no prices set.** | "The spending limit has been reached.", "No spending limit has been set yet.", "The AI model has no prices set, so its cost could not be tracked." or "It could not be confirmed as allowed, so nothing was sent." | Raise or set the budget, or give the model a rate card |
| **Stopped by your organization’s own policy. The account would have allowed it.** | "It could not be confirmed as allowed, so nothing was sent." or "The AI model’s settings changed while this was being decided." | Look at your own policy and model profile |

An entitlement can only stop a call. It can never allow something your policy denied.

## From the public API

The same answers come from `GET /api/v1/organizations/<id>/usage?period=2026-01`, `GET /api/v1/organizations/<id>/entitlements` and `POST /api/v1/organizations/<id>/budgets`, with the same permission checks. A request for another organization's data shows nothing from it.
