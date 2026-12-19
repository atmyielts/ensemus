# ADR-065: Client portal

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a third sessionless way into a company's data, for people who are not members (migration 0911).
**Date:** 2026-12-18
**Extends:** UX-16 (named client access)

## Context

Agencies, contractors and service firms want their clients to see how their work is going and talk about it, without emailing screenshots and without making clients members of the company.

## Decisions

**D1. A link, not an account.** A client's owner, or an owner or admin, makes a link for one contact of one client. Its 32-byte secret is shown once, kept as its SHA-256, works for 90 days (at most 180 in the database), and can be revoked at once. There is no client account, password or session.

**D2. The link binds only its hash.** A portal request binds the hash; a policy finds that one live link; the tenant and the link come from its row. In that transaction the policies allow only: reading that link, reading the shares for its client, reading their client conversation, and adding a comment as that contact. Nothing else in the company is reachable: not work, people, files or internal comments.

**D3. Work is shared one piece at a time, as a snapshot.** Someone who may change a piece of work shares it with its client (the client of its project). Only public or internal work. The portal shows a snapshot of its title, status and due date, which the platform worker refreshes each pass and removes if the work becomes confidential or restricted. Stopping sharing removes it and its client conversation.

**D4. A separate conversation.** Client comments and members' replies live in their own table, never mixed with the work's internal comments. The work's owner is told of each client comment once, by the platform worker.

**D5. Erasable, never exported.**

## Not proven

Not run against a real database: the sessionless policies, sharing through the work's rules, the worker's refresh. The public page has no rate limit of its own beyond the web tier's; a reviewer may want one. The database test is written for CI's run.
