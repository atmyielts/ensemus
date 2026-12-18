---
title: Billing and invoices
audience: user
area: admin
tickets: [BILL-01, BILL-02, BILL-03]
modes: [cloud, byom]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/account/page.tsx, apps/web/src/app/o/[organizationId]/account/billing/page.tsx, apps/web/src/app/o/[organizationId]/account/invoices/page.tsx, apps/web/src/app/o/[organizationId]/account/invoices/[invoiceId]/page.tsx, apps/web/src/app/o/[organizationId]/account/invoices/[invoiceId]/checkout/page.tsx, apps/web/src/app/o/[organizationId]/account/invoices/[invoiceId]/checkout/[sessionId]/page.tsx, apps/web/src/components/billing-account-form.tsx, apps/web/src/components/invoice-payment.tsx, apps/web/src/lib/invoice-payment.ts, apps/web/src/lib/account-destinations.ts, apps/web/src/server/billing-actions.ts, apps/web/src/server/checkout-actions.ts, apps/web/src/server/checkout-settings.ts, packages/application/src/saas/invoices.ts, packages/application/src/saas/checkout.ts, packages/application/src/saas/collections.ts, packages/saas/src/checkout.ts, packages/config/src/checkout.ts, packages/config/src/index.ts, packages/domain/src/policy.ts, apps/web/src/lib/messages.ts, tests/integration/saas-invoices.test.ts, tests/integration/saas-checkout.test.ts, tests/integration/saas-collections.test.ts, tests/unit/web-invoice-payment.test.ts, tests/browser/specs/invoices.spec.ts, tests/browser/specs/account.spec.ts]
tests: [tests/integration/saas-invoices.test.ts, tests/integration/saas-checkout.test.ts, tests/integration/saas-collections.test.ts, tests/unit/web-invoice-payment.test.ts, tests/browser/specs/invoices.spec.ts, tests/browser/specs/account.spec.ts]
---

# Billing and invoices

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

The billing pages hold the details your bills are addressed to, your invoices, and the way to pay one. This guide shows no prices.

**Your deployment may have billing turned off.** It is off until whoever runs Ensemus turns it on. The **Billing** page then says **Buying a plan online isn’t available for your company**. You can still save billing details and read any invoice you have.

## Who can use it

Owners and admins can read invoices, change billing details and pay. A member who opens these pages sees **Page not found**.

Open **Account and support**, then **Billing and subscription**. **Invoices** on that page opens the list. These pages stay open when your organization is read-only, suspended or leaving.

## Fill in your billing details

Do this first. Without these details, no invoice can be made for you.

1. Under **Billing details**, fill in **Billing name**, **Billing email** and **Country**. Country is a two-letter code in capitals, such as GB.
2. Add **Region code**, **Postal code** and **Tax identification** if they apply to you.
3. Choose **Save billing details**. You will see **Billing details saved.**

An issued invoice keeps the details it was issued with, so check them before the next one.

## Read an invoice

An invoice for your plan is prepared after a billing period ends. An invoice for a top-up is prepared when you order it. See [Plans and AI credits](plans-and-credits.md).

| Status | What it means |
|---|---|
| **Draft** | Tax and the final total are still being worked out. You cannot pay it yet |
| **Awaiting payment** | It has a number, a due date and a final total |
| **Paid** | The payment was confirmed, or there was nothing to pay |
| **Void** | It was withdrawn. The record stays |
| **Uncollectible** | It is no longer being collected. Contact support if you want to pay it |

An invoice lists each line, the tax and the total. **Prepaid usage statement** is for information only: it is not charged again. Owners get a notification when an invoice is issued.

If tax for your country has not been set up, the invoice cannot be issued. Ask support if one is missing, or stays a draft.

## Pay an invoice

Whether you can pay online depends on what whoever runs Ensemus has set up, and on the invoice’s currency. A new installation offers no way to pay online, and nobody has yet tested a real payment from start to finish. Payme and Click are for invoices in Uzbek so'm. Card payment through Paddle is for invoices in US dollars or euros.

1. Open the invoice and choose **Pay this invoice**.
2. Under **How would you like to pay?**, choose **Payme**, **Click** or **Visa or Mastercard**. You see only the ones that fit this invoice.
3. Choose **Continue to payment**, and finish on the payment company’s own page.
4. Come back. The invoice shows as paid only after the payment company confirms it, so choose **Check again** if it has not changed.

If you see **This invoice can’t be paid online**, choose **Ask support how to pay**.

## If a payment is not clear

| What you see | What to do |
|---|---|
| **A payment is already under way** | Choose **See payment progress**. Finish that payment before you try another way |
| **Your payment is being processed** | Wait. Do not pay again |
| **This payment didn’t go through** | Choose **Choose a way to pay** to start again |
| **We couldn’t confirm whether the last payment went through** | Check your bank or card statement. If no money left, open **Confirm you were not charged** |

To change your mind before paying, open **Pay another way instead** on the payment’s page. It is there only while closing that payment is safe.

## If an invoice is late

Your subscription may show **Payment past due**. What follows depends on the collection rules whoever runs Ensemus has published: reminders to owners, then a read-only or suspended organization. With no published rules, nothing happens by itself. Being late deletes nothing. Once every overdue plan invoice is paid, a restriction that came from them is lifted. One made for another reason stays. An unpaid top-up never restricts your organization.

## What it cannot do

- It does not save a card or take a payment by itself when an invoice is issued.
- It has no button to download an invoice or a receipt as a file.
- It has no button for a refund or for disputing an invoice. Use [support](support.md).
- It has no button to cancel an invoice. Use support for that too.
