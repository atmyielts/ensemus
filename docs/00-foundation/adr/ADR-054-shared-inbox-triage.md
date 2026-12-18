# ADR-054: Shared inbox triage

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables an admin writes, a sessionless forwarding address that keeps mail, and the platform worker filing work and proposing replies as a person (migration 0902).
**Date:** 2026-12-18
**Extends:** ADR-027 (verified external actions), ADR-053 (rules)

## Context

Small companies run their sales and support from one shared address. Mail gets missed, nobody knows who answered, and replies go out unchecked. They asked for each message to become work, and for a first reply to be ready for someone to check.

## Decisions

**D1. An inbox acts as one person and is answered on another's approval.** An owner or admin sets up an inbox: its name, the address people write to (a label only), the member it files work as, and optionally a second member who approves replies and the active email connection replies go through. Replies need both or neither, and the approver can never be the inbox's person, so nobody approves their own drafted reply. The person and the approver see the inbox and its mail; admins see all; nobody else does.

**D2. Mail arrives only through a secret forwarding address.** Ensemus does not log in to a mailbox. The company's mail service forwards each message as JSON (`from`, `name`, `subject`, `text`, `message_id`) to the inbox's address, whose 32-byte secret is shown once and kept only as its SHA-256. The route is the same bounded door as ADR-027's callbacks. The database binds only the hash; a policy lets that transaction read its one active inbox and add one new message to it while fewer than 500 wait. The text is kept as text, control characters removed, at most 20,000 characters, and the same message twice is kept once (by its Message-ID, or its sender, subject and text).

**D3. A fixed triage assistant files each message.** The platform worker, in the per-tenant automation pass, reads each new message with a fixed word reader (no model, so no mail leaves for a provider): invoice, order, complaint, question or other; urgent or not; English, Russian or Uzbek. It makes internal work as the inbox's person, titled by kind and subject, with the sender and text as the objective, keyed by the message so a retried pass makes it once. Then the company's email rules hear of it (ADR-053).

**D4. Replies wait for approval, through the existing send.** When replies are on and the sender is not a robot address, the worker proposes an `email.send` on the work, as the inbox's person, with the approver asked, through ADR-027's ordinary intent and approval. The drafted text is a fixed acknowledgement in the sender's language that promises nothing, and the person can change it, as with any send. If the draft cannot be made, the work is still filed and says so.

**D5. Erasable, never exported.** Both tables are erasable tenant content. The forwarding secret and the kept mail never leave in an export; the work they made does.

## Not proven

Written and unit tested where it is pure: the word reader, language, titles and replies. The database rules, the forwarding address against a real database, filing and proposing a send as a delegated person, and a real mail service forwarding have not been run. The database test is written for CI's run.

What the worker may read and write as the person is set by ADR-070 (migration 0914).
