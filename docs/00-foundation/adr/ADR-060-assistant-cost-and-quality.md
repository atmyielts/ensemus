# ADR-060: Cost and quality per assistant

**Status:** Accepted for build, not yet seen on a running system. No new tables.
**Date:** 2026-12-18
**Extends:** ADR-028 (governed AI, usage ledger)

## Context

Owners want to know, for each assistant, what it costs and whether it is worth it. Ensemus records each run's outcome, every model cost in the usage ledger, and each step a person was asked to approve; nothing added them up per assistant.

## Decisions

**D1. A read-only scorecard per assistant.** For the last 7, 30 or 90 days: runs, how many finished well (completed), how many did not (failed, timed out, out of budget, refused by policy, outcome not verified), how many were stopped, the spend the usage ledger recorded for its runs, and the steps a person was asked to approve and how many they refused. A run still going counts for neither.

**D2. Rates say nothing they cannot know.** Success is completed out of finished; overrides are refused out of asked; cost per good run is spend over completed. With nothing to divide, the page says "not yet". Money is shown in the unit the ledger records, micro-US dollars, as dollars and cents; no price is estimated.

**D3. Only for people who may view usage, under their own rules.** It needs `usage.view` (owners and admins), and every row is read under the ordinary rules for that person, so a run they may not see is not counted.

## Not proven

The arithmetic is unit tested. The queries against a real database, and whether every run is visible to an owner under the existing rules, have not been run. The database test is written for CI's run.
