# ADR-072: Bringing a person back, renaming the company, and changing what was fixed

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: what comes back with a person, and what a directory's decision overrides. Migration 0930.
**Date:** 2026-12-19
**Extends:** ADR-040 (repeating work), ADR-053 (rules) and ADR-032

## Context

Four everyday changes had no way to be made. A disabled member could never return, the company kept the name it was created with, a saved rule or repeating work could only be ended and typed in again, and repeating work had no API. The rows behind rules and repeating work are fixed on purpose, so that nobody changes what acts in another person's name. That stays.

## Decisions

**D1. An owner or admin brings a person back, by the ranks of disabling.** An admin cannot bring back an owner. The person keeps their role, teams and work. An invitation still refuses them, so there is one way back and it names who used it in the audit log.

**D2. What could act for them stays off.** They are signed out everywhere first, and nothing is restored if that fails. The change that makes them active also revokes their API keys, stops their assistants' unfinished runs, and pauses their rules, shared inboxes and repeating work. Each is audited with the reason `PERSON_LEFT`. Disabling had left these in place, harmless only while the person was disabled.

**D2a. The same when directory sync turns them on again.** It runs the same code (`former-authority.ts`) in the transaction that makes them active. Nobody is behind that request, so the database had let it near none of those rows but the runs. Migration 0930 adds one function that revokes and pauses for exactly one person: the one this connection's live token turned off, while still off. It turns nothing on, answers with IDs, and loosens no existing policy. It also pauses restricted repeating work, which an administrator cannot. A stopped run is kept under its own starter, because a stop must name a member, and the audit log names the service.

As in D2, only their sessions end outside that transaction: they belong to another database login, so they end just before it, and if that fails the person stays disabled. Doing all this at disabling instead was rejected: the same login is refused the same rows then, and it would make a mistaken switch-off permanent for their keys.

**D2b. The administrator always hears the same sentence.** After **Bring back** the page says that repeating work only that person can see, if they have any, was left as it was. Saying it only when there is some would tell an administrator that this person has work hidden from them, and the database does not show it to them to check.

**D3. A directory's decision stands.** A person whom directory sync turned off is refused, even when an administrator disabled them too and even when that connection is gone. Only the directory undoes it.

**D4. The plan's limit is checked again.** The number of active people a plan allows is counted under the same lock as every change of members. A Sovereign licence only shows its seats and never blocks, so it does not block here.

**D5. Renaming is for owners.** The task asked for owners and admins. `organization.manage` is an owner's in the policy, in its test and in the database's guard (migration 0404), and weakening a guard for a name is not worth it. The name has no version, so the form sends back the name it showed, and a save over someone else's is refused.

**D6. Copy and change.** A form filled in from the old rule or repeating work makes a new one and ends the old in one transaction. The new one passes every check that creating one does. It belongs to whoever saves it, acts as them, and starts switched on. So an admin can take over another person's, and cannot make anything act as that person.

**D7. No gap and no second run.** The old row is locked first, which waits for a worker that is making what is due. A date that had come due and was not handled goes to the new repeating work. A form sent twice makes one. A rule still set off by a web address keeps that address, so nothing that calls it has to change, and only its hash is ever read.

**D7a. A replaced rule's record goes to the new rule.** What a rule did is kept under a key: the kind of trigger with the due date, or the event. The new rule gets those rows in the same transaction, so it does not act again for any of them, through any number of replacements. One the worker was in the middle of counts as done, marked `REPLACED`. An administrator may write these rows only finished and only for a rule of their own made in that transaction. A rule changed from "due soon" to "overdue" watches for something else, so it starts afresh.

**D7b. Nothing is lost between passes.** The worker's place in a company's events is now a time and an event's ID, as ADR-076 did for webhooks, because everything one transaction writes has one time. A rule also did at most 50 things in a pass and lost the rest. The place, and calls and emails that wait, now stay where the first rule ran out of room.

**D8. Repeating work over the API.** List, read, save, pause, resume and end, through the same service as the pages, under `/organizations/{organization_id}/work-schedules`. Saving needs an `Idempotency-Key`, and the rest need `If-Match`. Replacing is left out: a caller can save one and end another, and the page is where a person sees both.

## Left open on purpose

- **An administrator cannot put away what they cannot see.** A person's restricted repeating work, and an assistant's run on work hidden from the administrator, are not paused or stopped on return.
- **The person's own Telegram chat, alert channels and connections come back with them.** They deliver to that person only.
- **A waiting call can be lost.** A call to a rule's web address that had not been handled yet goes with the old rule when it is replaced.
- **A partner company keeps the name it copied.** Federation stored it when they were connected.

## Not proven

Unit tested: the words and values both forms are filled in from, the API's shapes, and its entries in the OpenAPI document. Restoring by hand and by directory, renaming, replacing, full passes and every refusal have tests written for CI's database and its running stack. None of those has been run here, migration 0930 has not been applied to a database, and nobody has used the pages.
