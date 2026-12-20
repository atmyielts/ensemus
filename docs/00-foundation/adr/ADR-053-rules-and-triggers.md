# ADR-053: Rules and what sets them off

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: new tables an admin writes, a sessionless web address that adds an event, and the platform worker acting as a rule's person (migration 0901).
**Date:** 2026-12-18
**Extends:** ADR-040 (repeating work acts as its person), ADR-052 (the per-tenant automation pass)

## Context

Companies asked for work to look after itself: "if it is two days overdue, give it to someone else and tell them", "when an email arrives, open a piece of work", "when an order system calls, make the work". Each of these is small, but they must never act beyond what a person could do, and never surprise anyone with a sudden flood.

## Decisions

**D1. A rule is a trigger, optional narrowing, and up to five actions.** Triggers: overdue by N days, due within N days, status changed (to a given status or any), owner changed, an email filed from a shared inbox (ADR-054), or a call to the rule's own web address. Actions: give the work to a member, alert the owner, the rule's person or a named member (an ordinary notification, so it reaches the inbox, email and Telegram the person chose), add a comment, move the due date later, or make work. Email and web address triggers bring something new, so their rules must make exactly one piece of work and cannot reassign or move a date; the others act on existing work and cannot make any. The rule is stored as checked JSON (`parseRuleDefinition`), and anything it cannot read pauses the rule.

**D2. A rule acts as the person who saved it.** Only an owner or admin saves, pauses or removes rules, and every person a rule names must be an active member when it is saved. The platform worker runs each rule as that person (a delegated context, checked fresh), through the same services as a work page: `setOwner`, `updateWorkUnit`, comments, `notify`, and the repeating-work path for new work. Time triggers read candidates as that person, so a rule never sees more than they do, and by default only public and internal work. A rule whose person left is paused with a reason, never handed to someone else.

**D3. A rule's web address is a secret and adds one event, nothing more.** A webhook rule gets a 32-byte random secret, shown once and kept only as its SHA-256. The route uses the same bounded door as ADR-027's callbacks (body limit, per-caller and per-replica limits, the same answer whatever happened). The database binds only the hash; a policy lets that transaction read its one active rule and add one pending event for it while fewer than 100 wait. The body is believed only as text: a title, a sender and up to twenty short fields. The worker acts on it later.

**D4. Plain words make a draft, never a rule.** "If overdue 2 days, reassign to Aziz and alert" is read by a fixed phrase reader into a draft that the admin sees and saves. Names must match exactly one member. Anything the reader does not know is refused with a reason, not guessed. No model is involved, so drafting never sends company words anywhere.

**D5. Once per occurrence.** Each action set is claimed under a key before it runs: the due date for time triggers (moving the date arms the rule again), and the event's ID otherwise. A second pass finds the claim and does nothing. At most 50 firings per rule per pass, read from the per-tenant automation pass (ADR-052) every minute. Field changes are read from the company's own domain events from a cursor that starts at the first pass, so turning rules on never replays history.

**D6. Erasable, never exported.** The four tables are erasable tenant content through `lifecycle.adopt_erasable_tables`, and a copy of a company keeps none of them.

## Not proven

Written and unit tested where it is pure: checking a rule, reading plain words, windows, keys and titles. The database rules, the sessionless address against a real database, and the worker acting as a person (including whether each write passes the existing rules for a delegated person) have not been run. The database test is written for CI's run.

What the worker may read and write as the person is set by ADR-070 (migration 0914).
