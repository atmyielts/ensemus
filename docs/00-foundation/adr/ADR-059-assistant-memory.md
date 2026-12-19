# ADR-059: Assistant memory people can see and have forgotten

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a new table, and the platform worker deleting company facts on a person's request (migration 0906).
**Date:** 2026-12-18
**Extends:** ADR-029 (company knowledge and facts)

## Context

Companies want to know what their assistants "remember" about them, to check it, and to remove what is wrong or should no longer be kept. Ensemus already keeps per-company facts that people propose and review (ADR-029), and assistants are given only verified ones. What was missing was one place to see that memory and a way to delete a fact: until now a fact could be disputed, rejected or replaced, but not removed.

## Decisions

**D1. Assistant memory is the verified facts.** There is no second store. The Assistant memory page lists the facts assistants are given, and links to Knowledge for proposing and reviewing. An assistant's own `propose_only` memory setting already makes its suggestions wait for review there.

**D2. Forgetting is asked for, then done by the platform worker.** An owner or admin who may review facts asks for a fact to be forgotten, with a reason, if they can see it. One open request per fact. The platform worker, in the per-tenant automation pass, deletes the fact through the only path allowed to delete one (the service actor, 0201), which also removes its evidence links and graph edges, and records the outcome once.

**D3. What stops it is said plainly.** A legal hold refuses the deletion (0515), and so does a newer fact that replaced it and still points to it. The request is then settled as refused with that reason, and the fact stays. Nothing about the hold is bypassed.

**D4. The request is the record.** Who asked, when, why and what came of it are kept with the company and erasable with it; they are not exported.

## Not proven

Not run against a real database: the request rules, the worker's deletion through the service path (including what the legal hold trigger needs), and what happens to a fact's other links. The database test is written for CI's run. Assistants proposing facts on their own during a run is not built here; it belongs to the assistant runtime.
