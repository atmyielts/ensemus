# ADR-069: Payme and Click payment links inside work

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables people write (migration 0912, with the return address rule corrected in 0915).
**Date:** 2026-12-18
**Extends:** ADR-032 D4a (the platform's own Payme and Click checkout)

## Context

Companies in Uzbekistan send their clients invoices and want them paid by Payme or Click. Ensemus already takes payment for its own bills through both, with link builders that check every value. Companies asked to draft the same kind of link for their own invoices, from the work the invoice is about.

## Decisions

**D1. The company's own IDs, which are not secrets.** An owner or admin who manages billing enters the company's Payme merchant ID and/or Click service and merchant IDs, and the page to return to. These appear on any checkout page anyone opens. No key, password or token is entered or stored.

**D2. A link per draft, built, never called.** A person who may change a piece of work drafts a link for an amount in so'm (kept exactly, in tiyin, with no rounding) and what it is for. The link is built with the platform's own `paymeCheckoutUrl` and `clickCheckoutUrl`, with the draft's ID as the order reference, and kept with the work. Nothing calls Payme or Click. The person sends the link; a draft can be cancelled.

**D3. Payment is not confirmed here.** Confirming a payment needs Payme's and Click's callbacks to the company's merchant account, which belong to that account, not to Ensemus. The page says to check payment in the Payme or Click account. Reconciling with accounting stays with the existing invoice drafts (EXP-02).

**D4. Erasable, never exported.**

## Not proven

Amount parsing is unit tested; the link builders were already tested with the platform's checkout. The database rules have not been run, and no link has been opened at Payme or Click. The database test is written for CI's run, with made-up merchant IDs.
