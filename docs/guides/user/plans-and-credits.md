---
title: Plans and AI credits
audience: user
area: admin
tickets: [COMM-01, BILL-04, BILL-05]
modes: [cloud, byom]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/account/billing/page.tsx, apps/web/src/app/o/[organizationId]/account/credits/page.tsx, apps/web/src/lib/credits.ts, apps/web/src/lib/account-destinations.ts, apps/web/src/server/billing-actions.ts, apps/web/src/server/credit-actions.ts, packages/application/src/saas/catalog.ts, packages/application/src/saas/subscriptions.ts, packages/application/src/saas/credits.ts, packages/application/src/saas/top-ups.ts, packages/saas/src/entitlements.ts, packages/commercial/src/index.ts, packages/config/src/index.ts, docs/00-foundation/adr/ADR-051-prepaid-credit-admission.md, packages/domain/src/policy.ts, apps/web/src/lib/messages.ts, tests/integration/saas-subscriptions.test.ts, tests/integration/saas-credits.test.ts, tests/stack/saas-credits-api.test.ts, tests/browser/specs/credits.spec.ts]
tests: [tests/integration/saas-subscriptions.test.ts, tests/integration/saas-credits.test.ts, tests/stack/saas-credits-api.test.ts, tests/browser/specs/credits.spec.ts]
---

# Plans and AI credits

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A plan says what your organization may use. AI credits pay for AI model use when Ensemus supplies the model. This guide shows no prices.

**Your deployment may have this turned off.** Plans, top-ups and AI models supplied by Ensemus are all off until whoever runs Ensemus turns them on. On a plan with credits, AI model use is a separate switch, even with your own key.

**Assistants need a current plan.** Without one they cannot use an AI model, even if you bring your own.

## Who can use it

Owners and admins can see the plan and credits, and change them. A member who opens these pages sees **Page not found**.

Open **Account and support**, then **Billing and subscription**. **Credits and top-ups** is on that page.

## Choose or change a plan

**Available plans** lists the plans published for your kind of account. If it says **No plans to choose from yet**, ask support. The buttons below appear only when billing is turned on.

1. Read what the plan includes: its payment terms, member limit, credits and features.
2. Choose **Start subscription**. If you already have a plan, choose **Change plan** on another one.
3. After a change, read the message at the top. It says whether the change is active now or scheduled for the end of this period.

Starting takes effect at once, with no further question, and begins a billing period that will be invoiced. See [Billing and invoices](billing-and-invoices.md).

A change waits for the end of the period if the new plan has fewer features, fewer credits or a lower member limit, bills on a different cycle, or allows fewer people than you have now.

**Check your member count before you move to a smaller plan.** If more people are active than the plan allows when it starts, your whole organization becomes read-only. Nothing is deleted, but only support can open it again. Reduce the number of active members before that day.

## Cancel a plan

1. Under **Subscription**, open **Cancel subscription**.
2. Tick the box and choose **Schedule cancellation**.

Your plan continues until the current period ends. Until then, **Keep subscription** takes the cancellation back. After it ends, assistants can no longer use an AI model, and your data is kept. Cancelling a plan does not close your organization. See [Closing your account](closing-your-account.md).

## Read your credits

| What you see | What it means |
|---|---|
| **Credits left** | What was left when use was last counted. It can fall below zero when the last work cost more than was left |
| **Included each period** | What your plan adds when each billing period starts |
| **Recent credit activity** | Credits added and used, newest first, up to 100 lines |

Use is counted in the background, about once an hour, so work that has just run may not show yet.

An organization set up to bring its own AI model has no credit balance. The page says so, and the company behind the model bills you.

## Buy a top-up

A top-up is possible only if your plan allows it and your organization is active. Fill in your billing details first.

1. Under **Available top-ups**, open **Review top-up**.
2. Tick the box to agree to the price shown, and choose **Create top-up invoice**.
3. The invoice opens as a draft. When it shows **Awaiting payment**, pay it.
4. The credits arrive after the payment is confirmed. **Top-up orders** then shows **Credits added**.

No top-up is ever bought automatically.

## When credits run out

On a plan with credits, a fixed amount is set aside before every AI model call. **This includes calls to a model you connected with your own key.** If too little is free, the call is refused, so work can stop before **Credits left** reaches zero. Each amount set aside is released after 15 minutes.

Only the use of models that Ensemus supplies is then taken from your credits. See [Using your own models](your-own-models.md).

When credits run out, you can buy a top-up if your plan allows it, change plan, or wait for the next period. A budget is separate: see [Usage and budgets](usage-and-budgets.md).

## When it refuses

| What you see | What it means |
|---|---|
| **Billing is not available here.** | Billing is turned off on this deployment |
| **The price changed after you saw it, so nothing was bought. Check it and try again.** | Open the page again and read the new price |
| **This plan does not allow buying extra usage.** | Your plan has no top-ups, or your organization is not active |
| **This work waits for other work that is not done yet. Finish that first, then try again.** | When you order a top-up, this means your billing details are missing |
| **Tax for this place has not been set up, so no invoice can be issued yet.** | Ask support. Nothing was bought |
