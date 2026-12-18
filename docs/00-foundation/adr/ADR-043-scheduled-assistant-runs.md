# ADR-043: Repeating work that starts an assistant

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: the platform worker starts an assistant run for a person who is not present (migration 0861).
**Date:** 2026-12-18
**Extends:** ADR-040 (repeating work), ADR-028 (runs)

## Context

Repeating work (ADR-040) makes a piece of work as its person on each date. People asked for "do this every Monday" for assistants and workflows too. Starting an assistant run has needed a person at the web tier, except for client onboarding, where the worker starts a run bound to the person's own saved request (`requestOnboardingAgentRunInTx`).

## Decisions

**D1. Repeating work may name one published assistant version.** The person must be able to run assistants and the version must be published when they save it. It is part of the schedule's fixed content: 0860's guard already refuses any change but the moving columns.

**D2. The worker starts it as the person, bound to their schedule.** After making the work, the same pass starts the run as the delegated person, with their role read again now. `startScheduledAgentRunInTx` takes nothing from a caller but the schedule and work IDs: the schedule must be the person's own, active and locked by this pass; the work must be theirs and not yet recorded against any date. The usual start checks all run again (person, work state, version published, model and budget).

**D3. A refusal keeps the work and pauses the schedule.** The start runs inside a savepoint. If it is refused, only the run is undone, the occurrence records the reason, the person is told, and the schedule waits for them, as it does for any other refusal.

**D4. The database checks the record.** An occurrence may name a run only when it is the delegated person's own run, on the work that occurrence made, for the version the schedule names. A schedule may name only a version of its own organization. There are no foreign keys into `ai.*`, so erasure keeps its order.

**D5. Workflows do not repeat yet.** Starting a workflow needs an owner or admin with a live studio session (0412 `studio.author_allowed`), on purpose: a workflow can hold external actions. Letting the worker start one would loosen that gate, which needs its own decision. Proposed for the reviewer: an owner or admin saves the schedule in a studio session, the spec version is pinned, and each start rechecks their role, membership and the organization's SSO rule, with no session.

**D6. The worker may read back only the work it just made (0863).** The usual rule on who reads work has no case for a worker acting for a person outside a workflow or onboarding, so the start could not find the work it had just made. 0863 adds one case to `work_material_read`: the platform worker, as the delegated person, may read a work row the person made in this same transaction, that no occurrence records yet, and that the person could read anyway, while the transaction names (`app.work_schedule_id`) an active schedule of theirs that starts an assistant. The check uses the row's own columns, so it never queries the table from inside the table's own policy. The selector picks a schedule and grants nothing alone. Flagged for human security review.

## Not proven

The integration tests are written for CI's database run and have not run here. No scheduled run has been seen on a running system.
