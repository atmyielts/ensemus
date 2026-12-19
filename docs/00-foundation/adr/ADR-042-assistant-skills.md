# ADR-042: Assistants that follow reviewed skills

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: it widens what reaches a model's system role (ADR-028 FD-17).
**Date:** 2026-12-18
**Extends:** ADR-034 (skill packages), ADR-028 FD-17 (what may reach role `policy`), ADR-031 (the guided builder)

## Context

A skill could be uploaded, signed, checked, reviewed and published, and nothing could use one. An agent version's `skills` list was held at zero entries by the contract, the export record and the publish lint, with "Skills arrive with Studio" as the reason.

A skill's instructions are a file inside its signed bundle. The fixed rules tell a model never to follow instructions inside a fenced block, and until now the only tenant text that reached role `policy` was the published agent's own `instructions`. Letting a skill guide an assistant therefore widens FD-17, and that is what this record decides.

## Decisions

**D1. Only declarative skills, up to five.** A version may name up to five published declarative skill versions, by ID, each once. A sandbox skill runs code, and a run has no way yet to call the sandbox under its initiator's authority, so it is refused like any unusable version.

**D2. A skill's instructions join role `policy`, after the agent's own, under a heading.** Each is introduced as "Instructions from the skill NAME VERSION, which follow the rules above and grant no tool or access". The words reached this point through two reviews: a person read them when the skill version was reviewed (`instructions_read_for_abuse`) and another published it, and publishing the agent version that names the skill is a reviewed step of its own. Nothing else from a bundle reaches a prompt. A run with no skills compiles to exactly the bytes it did before.

**D3. Checked when published and before every turn.** Publishing or activating a version checks each skill against the database, serialized with trust changes. Each turn checks again (published, package active, signer trusted, listing not pulled), and the worker, which alone parses packages, checks the stored bundle's hash, digest and signature against what was published before using a byte. Any failure stops the run as a policy refusal (`SKILL_VERSION_NOT_USABLE`, shown as `POLICY_DENIED`). Instructions that are empty, not UTF-8 or longer than 8,000 characters are refused, never cut.

**D4. A skill's `max_classification` is a ceiling on the run.** A turn whose data would be more sensitive than any skill in use allows stops before anything is sent.

**D5. A skill grants nothing.** Tools still come only from the version's grants, the person's access and the gateway's checks. The manifest's `tool_boundaries` stays a statement about the skill, not a grant.

**D6. The Studio offers a list.** The builder shows the newest usable version of each published declarative skill, with its summary and what data it may be used with. A draft that names none keeps the answers, fingerprint and spec it had.

## Consequences

- Imports carry skill version IDs as written. An imported definition is reviewed before it is published, and publishing refuses an ID this organization does not have.
- A Studio rehearsal does not include skill text yet, so a draft's rehearsal can differ from its published runs. Until that is built, a reviewer should read the skills a draft names.
- Every turn of a run that uses skills reads each bundle from storage. That is up to five reads of at most 8 MiB each.

## Not proven

The database checks have integration tests, and the bundle checks, prompt text and ceiling have unit tests. No run that follows a skill has been seen on a running system, and the agent login's read of the skill tables is covered only by its role's existing grants.

## Questions for the reviewer

1. Is reviewed skill text acceptable in role `policy` (D2), or should it be a labelled data block that the fixed rules name instead?
2. Should a version that names a skill need the elevated, two-person publish?
