# ADR-056: Saved example tasks for assistants

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables an admin writes and the platform worker updates (migration 0904).
**Date:** 2026-12-18
**Extends:** ADR-031 D5 (Studio simulations), AGENT-16 (assistant checks)

## Context

Before publishing a change to an assistant, people want to know whether it still handles the tasks they care about, and whether the change made anything worse. The assistant checks (AGENT-16) run a fixed suite the platform defines. Studio's simulations run fixed scripts. Neither runs the company's own examples, and neither compares two versions.

## Decisions

**D1. An example is a task and its steps.** An owner or admin saves up to 20 examples on a draft: a name, the task in people's words, up to ten steps (a known tool and the class of data it touches), whether those steps should go through or the assistant should be stopped, and whether the answer must cite its sources. Only tools Studio's simulator knows can be named, so a new tool is never judged harmless by being new.

**D2. A check runs every example against the draft and the version published now, with no model.** Asking for a check copies the draft's compiled spec and the latest published version's spec into the trial, as they are at that moment. The platform worker, in the per-tenant automation pass, runs each example through Studio's pure simulator against both, and records for each whether it went as expected and whether that is better, worse or the same than the published version (or new, when nothing is published). Results are written once, by the worker alone.

**D3. What a check shows, and what it does not.** A check shows what the assistant is allowed and configured to do for each task: which steps its tools, data classes, limits and approvals let through or stop. It does not show the quality of a model's words, because no model is called; that stays with the signed assistant checks (AGENT-16) required at publishing, which this does not replace.

**D4. Erasable, never exported.** Both tables are erasable tenant content; a copy of a company checks its own drafts.

## Not proven

Written and unit tested where it is pure: checking an example, running it through the simulator and comparing outcomes. The database rules and the worker against a real database have not been run. The database test is written for CI's run.
