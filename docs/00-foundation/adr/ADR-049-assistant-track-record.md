# ADR-049: An assistant's track record

**Status:** Accepted for build, not yet seen on a running system. No migration.
**Date:** 2026-12-18

## Context

People need a reason to trust an assistant with more work. The records already hold how every run ended, what people approved or turned down, and what was stopped. Approval for outside actions is fixed per tool class and enforced at the tool gateway; loosening it automatically would weaken a guard that the outside security review has not covered.

## Decisions

**D1. A record per published version, over 90 days.** A new version can behave differently, so it starts its own record. Only top-level runs on work the viewer can read are counted (row-level security), the same rules as the value report.

**D2. A stage, with its reasons.** New (fewer than 10 ended runs), needs attention (someone turned down a request or stopped a run), steady (at least 25 ended runs, at least 80% finished with an answer that passed its checks, nobody said no), building a record (anything else). The page states the rules and the reasons for each version.

**D3. Advice only.** The stage changes nothing the assistant may do. Outside actions need approval whatever the record. Widening its use (more people, more work) stays a person's decision.

**D4. Who sees it.** People who publish assistants (`agent.publish`), as for the value report.

## Consequences

- Earning less supervision automatically would be a separate change to the tool gateway, for after the security review.
- The thresholds are constants in `track-record.ts` and tested.
