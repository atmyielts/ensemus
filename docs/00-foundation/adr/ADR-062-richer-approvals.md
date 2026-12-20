# ADR-062: Two-person approval and approving similar steps for a day

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: it adds a refusal to every approval decision when a company asks for a second person, and lets the platform worker approve on an approver's standing instruction (migration 0908).
**Date:** 2026-12-18
**Extends:** WORK-05 (approvals bind one exact action), ADR-052 D4 (deciding from a chat)

## Context

Companies asked for three things: a second person on risky steps, a way to approve the same routine step many times in a day without clicking each, and approving with an edit. An approval binds one exact action to one named approver, and that must stay true.

## Decisions

**D1. Two-person approval is a company choice, off by default.** An owner or admin names the steps that need a second person: any tool by name, or `outside` for every step that sends or changes something outside Ensemus. For those, the approver's approve is refused (`SECOND_PERSON_REQUIRED`) until someone else who can read the work has co-signed the exact action, by its hash, while it is pending. A co-sign is refused for one's own approval. Refusing a step never needs a second person. Every way of deciding goes through the same check: the web, a chat (ADR-052) and an allowance.

**D2. "Approve similar for a day" is the approver's own, narrow allowance.** After approving a step, its approver may allow steps like it: the same tool and the same target (for a send, the same connection), on public or internal work, at most 20, for at most a day. The platform worker applies it as the approver through the ordinary decision, with every check, and counts each use in the same transaction; a step needing a second person is never approved this way, and nor is one that changed. The approver sees their allowances and can end one at once. The audit names each decision made by an allowance.

**D3. Approving with an edit stays two steps.** Changing what is approved changes what the approval binds to. For a send, the existing revise path (QA-007) closes the old intent and proposes the edited one for a fresh decision, which keeps "the approver saw exactly what goes". A one-step "approve with edit" is not built.

**D4. Erasable, never exported.** The three tables are erasable tenant content.

## Not proven

Not run against a real database: the policy and co-sign rules, the refusal inside decisions, and the worker applying allowances as a delegated approver. The database test is written for CI's run.

What the worker may read and write as the person is set by ADR-070 (migration 0914).
