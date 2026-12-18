# ADR-051: Prepaid credit admission

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: migration 0867. Off until prices are published and that review has happened.
**Date:** 2026-12-18

## Context

Hosted (Cloud) model calls are billed from prepaid credit. The entitlement check could read the balance, but a read is not authority: many calls could each see the same credit and all start. So `@ensemus/commercial` refused every Cloud call until an atomic hold existed.

## Decisions

**D1. A hold before every hosted model call.** `billing.admit_prepaid_call(hold, seconds)` takes a per-organization transaction lock, counts the balance less every open hold, and either refuses or records a hold. Two calls can never count the same credit.

**D2. Fixed hold, bounded life.** The hold is one configured amount (`ENSEMUS_PREPAID_HOLD_MICROCREDITS`) that has to cover the costliest single call. Holds last 15 minutes and expire on their own; the usage ledger, as before, records what was actually spent. Holds older than a day are removed by the next admission.

**D3. No direct access.** No role can read or write `billing.credit_holds`; only the definer function, inside the same bounded scope the entitlement read uses (0509), with the caller, person and tenant checked again. The table is billing history, kept through erasure like the rest of `billing`, and not exported.

**D4. Off by default, and nothing else changes.** Without a configured hold, or with billing off, hosted mode stays refused for everything exactly as before. BYOM and Sovereign are untouched.

## Consequences

- Turning it on is an operator decision after prices are set and the security review is done.
- A fixed hold over-reserves for small calls during its 15 minutes; it can only refuse early, never let spending exceed the balance by more than the gap between the hold and a real call's cost.
- Sizing the hold per call from the model's limits and the rate card is a later refinement.
