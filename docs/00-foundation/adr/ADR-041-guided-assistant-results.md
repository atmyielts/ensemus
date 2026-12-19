# ADR-041: What a guided assistant's result has to show

**Status:** Accepted for build, not yet seen on a running system
**Date:** 2026-12-17
**Extends:** ADR-028 (runs), ADR-031 D5 (the guided builder), ADR-038 D5 (connections a model may name)

## Context

An assistant built in the Studio could be published, started and approved, and its run still ended "Outcome unknown" every time. Three things caused it:

1. The builder asked every version for `schema_check`, which parses the final answer as JSON. The model is never asked for JSON: both result formats are text.
2. `source_citation_check` counted only the sources listed on a draft file. An assistant without the draft-file tool could never pass.
3. `email.send` needs a `connection_id` and the exact sending address, and the prompt listed only Google and Microsoft connections. A model could not name the email connection it was granted.

## Decisions

**D1. The builder asks only for checks its formats can meet.** A guided version compiles to `source_citation_check` and `organization_policy_check`. `schema_check` stays for a version that asks for JSON. Nothing is relaxed for those.

**D2. An answer can show its sources by naming them.** The check passes when a draft file lists a source, as before, or when the final answer contains the ID of a work item or file that this run's own input record says it read. An ID the run never read counts for nothing. The client brief keeps its own stricter proof.

**D3. A run granted `email.send` is told the organization's active email connections,** by ID, type, sending address and name, with the name fenced as data. The gateway's own check of the connection does not change, and every email still waits for a person. A run without `email.send` has the same prompt bytes as before.

**D4. The Studio says where a result goes.** A run's answer is deleted when the run ends (ADR-028 FD-5), so an assistant that cannot save a draft file leaves nothing to read. New assistants start with that ability ticked, and a draft without it carries a plain warning. Nobody is stopped from publishing one.

## Consequences

- A draft saved before this change has the old fingerprint. Asking for its review is refused until it is saved and rehearsed again. A version already published keeps its old checks; publish a new one.
- "Finished" means an answer arrived, named a source it read, and nothing was refused. It does not mean the answer is right. A person still completes the work.
- The joined path, from a published version to a sent email, needs a test on the running stack before anyone calls it tested.
