# ADR-048: Workflows from plain words

**Status:** Accepted for build, not yet seen on a running system. No migration.
**Date:** 2026-12-18

## Context

Building a workflow in the Studio means placing every step by hand. People can say how a process goes far faster than they can draw it. The web tier never calls a model, no worker may write a Studio draft (`studio.author_allowed()` needs a person's live session), and model calls belong to runs with their limits, budgets and approvals.

## Decisions

**D1. An ordinary assistant run does the writing.** "Describe a workflow" makes a piece of work holding the description and sends it to the assistant the person chooses as a chat message (ADR-046), followed by fixed instructions for the graph format. Every limit, budget, approval and data rule of a run applies, and no new model path, model approval, table or migration exists.

**D2. The assistant saves a draft file; it writes no workflow.** It answers with `workflow.json` through its draft-file tool, which needs no approval and sends nothing.

**D3. Only catalog-free steps are asked for.** The instructions name `start`, `work_item`, `human_approval`, `evidence_check` and `end` only, so a draft never names an assistant or a tool and never contains an outside action. A file that does is still checked, and the Studio's own rules apply to it.

**D4. The person makes the draft.** "Use this draft" reads the file again as that person (every check reading a file has), parses it with the Studio's own schema, and creates the draft through `createProcessDraftInTx` in their session. Nothing on the form is trusted for the graph. The audit record says the draft was `DESCRIBED`. The draft starts at "internal" and is reviewed, rehearsed and published like any other.

**D5. What is wrong is shown, not hidden.** Before using a file, the page lists its steps and the compiler's objections in the Studio's own words; a file that is not a workflow says so and cannot be used.

## Consequences

- An organization needs a published assistant that can save draft files before this works.
- The description lives as work and a chat message, so it follows their visibility, retention and erasure rules.
- Quality depends on the model. The compiler and the person's review stay the controls.
