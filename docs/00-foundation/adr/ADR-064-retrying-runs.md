# ADR-064: Retrying runs that stopped on a temporary problem

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: the platform worker starts assistant runs as their person (migration 0910, and one new start function in `run-control.ts`).
**Date:** 2026-12-18
**Extends:** ADR-028 (governed AI runs), ADR-043 (a schedule starting its assistant)

## Context

An assistant run sometimes stops for a reason about the moment, not the run: the model could not be reached, no worker was free, or the run was left unfinished. People then have to notice and start it again. They asked for these to be tried again by themselves, within budget, and to hear how it ended.

## Decisions

**D1. Only temporary stops.** A top-level run that failed or timed out with `MODEL_UNAVAILABLE`, `WORKER_UNAVAILABLE` or `STRANDED` is retried. Never a refusal, an approval denied, a limit, a budget, a stop by a person, or a child run.

**D2. Twice at most, later each time, as its person.** The platform worker, in the per-tenant automation pass, keeps one chain per original run. It tries again after five minutes, then after twenty, as the run's own person (a delegated context, checked fresh), through `startRetryRunInTx`, which accepts only while a waiting chain names that person, that work and that version, and then calls the same start as any run: the version must still be runnable, the work must still take a run, only one run may be active on it, and the budget checks run as always. At most 20 retries start per company per day, so an outage cannot run up a bill.

**D3. One summary.** When a retry finishes well, or the chain gives up (twice stopped again, refused by a check, or the person left), the person who started the run is told once. The Retried runs page lists chains for the runs they started, or all for an admin.

**D4. Erasable, never exported.**

## Not proven

The delays and which stops count are unit tested. The worker starting a run as a delegated person against a real database, including whether the existing rules on `ai.agent_runs` accept that insert for a retry, has not been run. A work unit whose status no longer takes a run is not reopened: the chain gives up and says so. The database test is written for CI's run.

What the worker may read and write as the person is set by ADR-070 (migration 0914).
