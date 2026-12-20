# ADR-052: Working from Telegram

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables a person writes, a queue the alert sender writes across tenants, and the platform worker deciding approvals as the approver (migration 0900).
**Date:** 2026-12-18
**Extends:** ADR-044 (alerts on Telegram)
**Extended by:** ADR-079 D7 (`/ask`, voice messages and `/yes`, migration 0937)

## Context

People already get alerts from the company's Telegram bot (ADR-044). They asked to act from the same chat: add a piece of work while away from a desk, see what waits for them, comment, and approve or reject a simple step. ADR-044 D1 keeps company content out of Telegram, and that has to stay the default.

## Decisions

**D1. Off unless the company allows it.** An owner or admin turns on "work in Telegram" for the whole company. With it off, the bot sends what ADR-044 sends and nothing more, and takes no command. With it on, the bot sends work titles and step names to chats that people turn on, and Telegram keeps them. The page says so where the switch is. This is the only way past ADR-044 D1, and it is the company's own choice.

**D2. A person turns on commands for one of their own linked chats.** Only a chat already linked for alerts, active and their own, can take commands. A chat takes commands for one company at a time (a unique index over all companies), so a command is never carried out in the wrong one. Turning it off, or the chat being revoked, stops it at once: both the sender and the worker check again, the worker by asking only whether that chat is still linked (0916).

**D3. The alert sender queues, the platform worker acts.** The alert sender already reads the bot's updates (ADR-044 D5). A message that is a command is checked against its chat and queued in `platform.telegram_commands`, with its tenant bound; help is answered there and then. The sender never reads work, approvals or codes. The platform worker, on a new per-tenant Temporal Schedule every minute (`tenantAutomationWorkflow`), carries each queued command out as its person (a delegated context, with their membership checked fresh), settles it once as done or refused with a code, and queues the reply, which the sender delivers. At most 60 commands per chat an hour. The web tier never sees the queue, the codes or the replies (restrictive policy: platform worker only).

**D4. Approving from a chat is narrow.** `/list` gives each item a five-character code for a day, bound to the chat. A code for a step records the step's action hash as it was listed; deciding goes through the same `decideApproval` checks (the approver, read access, pending, not overdue, the hash, a reason to reject) and is refused as stale if the step changed. Only steps a chat can show honestly are offered: public or internal work, a known tool that only reads or drafts, never a send, a connection's change or a review of the work's content. Everything else is counted as "decide in Ensemus". The decision is recorded as the approver's, with an extra audit entry saying it came from a chat.

**D5. A chat comment and a chat-made piece of work are the person's own.** `/new` makes work owned by its person through the same path as repeating work, keyed by the command, so a retried pass makes it once. `/reply` adds a plain comment, naming nobody, keyed the same way.

**D6. Erasable, never exported.** The five tables are erasable tenant content, like 0862's, through a migrator-only helper (`lifecycle.adopt_erasable_tables`) that later migrations reuse with the same postconditions 0864 checked by hand. A copy of a company keeps none of them.

## Not proven

Written and unit tested where it is pure: reading a command, codes, the bot's sentences, which steps a chat may decide, the sender's queueing and replies, and the automation pass. The database rules, the worker acting as a person against a real database (including whether each write it makes passes the existing rules for a delegated person), and a real bot have not been run. The database test is written for CI's run.

What the worker may read and write as the person is set by ADR-070 (migration 0914).
