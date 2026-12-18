# ADR-070: Reading work on a person's standing instruction

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: the platform worker reads work, and writes comments, as a person (migrations 0914 and 0916).
**Date:** 2026-12-18
**Extends:** ADR-052 (Telegram), ADR-053 (rules), ADR-054 (shared inboxes), ADR-062 (approvals), ADR-064 (retries)

## Context

Rules, Telegram commands, day-long approvals, retries and inbox replies are all carried out by the platform worker as the person who asked for them. The database lets that worker read a piece of work as a person only for a process run, a client onboarding, or work a schedule has just made (0754, 0863). For everything else it read nothing, so those features made work but could not act on it. CI's first database run showed this.

## Decisions

**D1. One named instruction, about one piece of work.** A delegated context may name one standing instruction: its kind and its ID. `work.standing_instruction_reader` then allows a read only when that instruction is the person's own, is live, and is about exactly that work:

| Kind | Live while | The work |
| --- | --- | --- |
| `rule` | the rule is active, and an occurrence claimed in the last hour is not yet settled | the work that occurrence names |
| `telegram` | the command is pending, its chat is still linked and still takes commands, and the company still allows them | the work its code stands for |
| `allowance` | the approval for a day is not ended or expired | the work the worker named as the one it is being applied to |
| `retry` | the retry is waiting | the work of the run being retried |
| `inbox` | the message is new and its inbox is active | the work the message was filed as |

The name only selects. It grants nothing without a matching row, and a row only the worker can write.

**D2. Never more than the person.** The person must be an active member, and must be able to read that work themselves. Public and internal work only; a retry is the exception, as it continues a run the person started on that work.

**D3. The existing reader is kept whole.** `work.material_reader` is copied from the catalog as it stands to `work.material_reader_before_instructions`, and the new one asks that first. Nothing it allowed or refused before changes for any other login, actor or instruction.

**D4. Comments.** A comment is still its author's own. The worker may write one for a person only from a rule or a Telegram reply, on the work that instruction is about.

**D5. Looking for work is the worker's own read.** Which work is overdue, which steps wait, and how many for a digest are read by the worker as itself, which it could already do, with each row held to what the person can read. A rule sees only public and internal work. `/list` leaves confidential work out, so its title never goes to Telegram.

**D6. A rule's own changes set off no rule.** Two rules that reassign to each other would otherwise pass work back and forth every minute. An occurrence is also counted per rule, so one rule acting on overdue work no longer hides it from another.

**D7. Named work cannot be changed.** Once an occurrence or a message names its work, it keeps naming it.

**D8. A chat must still be linked.** The reader checks this itself, as well as the worker's own check before each command. Without it, a chat unlinked after a command was queued could still open the work its code stands for. A linked chat stays visible only to its own person (0862), so the worker asks `platform.telegram_chat_live` about one chat and one person it already names, and learns yes or no and nothing else (0916). Only the worker's login may ask. Digests need no such check: the worker reads no chat for them, and the alert sender gives an unlinked chat no message.

## Not proven

The database rules, and each feature acting through them, have not been run here. The database tests are written for CI's run: each success, and the refusals (no name, another kind, a colleague, another company, other work, confidential work, a paused rule, a settled occurrence, an unlinked chat, the web tier).
