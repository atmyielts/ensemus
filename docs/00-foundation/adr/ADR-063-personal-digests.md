# ADR-063: Daily and weekly digests by email or Telegram

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a new table a person writes and the platform worker reads (migration 0909).
**Date:** 2026-12-18
**Extends:** ADR-027 (platform email), ADR-044 and ADR-052 (Telegram)

## Context

Email already gathers notifications into a daily digest per topic at 08:00 UTC. People asked for one summary of their day or week, at an hour that suits them in their own time zone, and on Telegram as well as by email.

## Decisions

**D1. A person's own digest, per channel.** A person chooses, for email and for one of their own linked Telegram chats: daily or weekly (on a weekday), at an hour in an IANA time zone. Only they see or change it, in code and in the database; a chat must be their own and active.

**D2. Sent by the platform worker, once.** In the per-tenant automation pass, each due digest's next time moves on first (daylight saving included, by walking whole hours in that zone), so a failure later never sends it twice. Then:
- **Telegram:** the worker counts, holding each row to what the person can read (ADR-070 D5), the decisions waiting for them, their overdue work, their work due within the day or week, and their unread notices, and queues one message with those counts and a link to the inbox, through the alert sender's outbox (ADR-052). Counts only: no title or name, so ADR-044 D1 holds.
- **Email:** the worker writes a `digest.ready` notification, which the existing mail path delivers by the person's email choices, linking to the inbox, which shows what waits as it is when opened.

**D3. The existing per-topic email digest is unchanged.** This is in addition to it.

**D4. Erasable, never exported.**

## Not proven

Timing and wording are unit tested, including Tashkent's hour and a weekly weekday. The database rules and the worker's counting for a person have not been run. The database test is written for CI's run.
