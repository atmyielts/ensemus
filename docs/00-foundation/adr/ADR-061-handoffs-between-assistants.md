# ADR-061: Handoffs between assistants

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables, and the platform worker writing offers that let a person start a run (migration 0907).
**Date:** 2026-12-18
**Extends:** ADR-028 (governed AI runs and delegation)

## Context

Companies want one assistant's finished work to go on to the next: the support assistant sorts a request, then the sales assistant drafts the follow-up. Delegation (a parent run starting a child with the intersection of its tools) already exists inside one run. What was missing was going from one finished run to the next assistant, without that step slipping past the rules that govern any run.

## Decisions

**D1. A plan, then an offer, then a person.** An owner or admin plans "when assistant A finishes, offer the work to assistant B". The platform worker, in the per-tenant automation pass, finds A's top-level runs that completed after the plan's place and writes one offer per run to the person who started it, and tells them. The worker starts nothing.

**D2. Accepting is the ordinary run start, as that person.** The person accepts at the web tier, and B starts through `startAgentRun`, as them, on the version of B published now: B must be published, they must be allowed to run it on that work, the budget must allow it, only one run may be active on the work, and every step B proposes needs the same approvals as any run. A refusal there comes back to them unchanged, and the offer stays open. Declining closes it.

**D3. Offers are for their person alone.** Only the person offered sees or decides an offer, in code and in the database. Plans are visible to members, so people know what may be offered to them.

**D4. Erasable, never exported.** Both tables are erasable tenant content; a copy of a company plans its own.

## Not proven

Not run against a real database: the plan and offer rules, the worker reading finished runs, and accepting through the run start. The database test is written for CI's run.
