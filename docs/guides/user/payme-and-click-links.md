---
title: Payme and Click links
audience: user
area: billing
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/payments/page.tsx, apps/web/src/server/payment-link-actions.ts, packages/application/src/invoice-payment-drafts.ts, packages/database/migrations/0912_invoice_payment_drafts.sql]
tests: [packages/application/src/invoice-payment-drafts.test.ts]
---

# Payme and Click links

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can draft a Payme or Click payment link for an invoice, on the piece of work it is about, and send it to your client.

## Add your company's IDs (owners and admins)

1. On **Work**, follow **Automation** at the bottom of the page, then **Open Payme and Click links**.
2. Enter your Payme merchant ID, or your Click service and merchant IDs, from your own merchant accounts, and the page your client returns to after paying.
3. Press **Save**.

These IDs are shown on any checkout page and are not secrets.

## Draft a link

1. Under **New payment link**, enter the work's ID, choose Payme or Click, and enter the amount in so'm and what it is for.
2. Press **Draft link**, copy the link, and send it to your client.

Press **Cancel this link** if you no longer want it used.

## Checking it was paid

Ensemus does not contact Payme or Click and does not see whether a link was paid. Check that in your Payme or Click account.
