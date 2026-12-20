# ADR-079: An assistant for every employee

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: who may start an assistant, who may approve what it wrote, who may read what was said to it, and the sound of a person's voice (migrations 0936 and 0937).
**Date:** 2026-12-20
**Extends:** ADR-027 (exact approvals), ADR-028 (governed AI), ADR-046 (one run per message), ADR-052 (working from Telegram), ADR-070 (standing instructions)

## Context

The first design had a personal assistant for each person: `docs/01-product/04-capability-catalog.md` lists it as core, and `docs/01-product/03-experience-design.md` names "My assistant" in the menu. The M7 slices then said that a heading may exist only where real data backs it. There was none, so the heading was left out, and the feature behind it was never built. Only owners and admins could start an assistant at all.

The owner asked for it back, with three things around it: one flow whose value is plain at once (ask, a draft from company knowledge, approve, a receipt), voice, and conversations that owners and admins can check.

## Decisions

**D1. One published assistant, given to everyone.** A company chooses one of its published assistants. Each person's own is that assistant, run as them, with a name and a note they write. It is not a separate version for each person: one version is reviewed, published, budgeted and stopped, and a thousand copies would not be.

**D2. Anyone active may start that one, and no other.** Starting any assistant is still for owners and admins. The single exception is a version of the chosen assistant, started by asking, as the person asking, on work they may change. It runs with their access, so it can read nothing they cannot. Everything else about a run holds: one at a time on a piece of work, the budget, the limits, approvals, the stop.

**D3. A person's note is data.** It is put in the prompt beside their request, fenced like any other text, only on their own run of this assistant. It can change tone and form. It cannot change the instructions or what tools there are. Only the person reads it. An admin sees that it exists in the count of rows and nothing more.

**D4. A company may let people approve their own assistant's everyday email.** An approval is normally someone else's. An owner can turn on one exception, and an admin cannot. It holds only when all of these do: the run was the personal assistant's, started by that person and by no other assistant; the step is an email; the work and everything the run read is public or internal; and no approval rule asks for two people. Never from a chat, and never by a standing allowance. It is checked when the approver is chosen, when they decide, and again just before sending, so turning it off stops what still waits. The decision is marked `OWN_ASSISTANT` in the audit record. Choosing a different assistant while it is on needs an owner too, because it is the same decision.

The last check is the application's. The database holds that only an owner can turn the setting on (0936), but an approval row whose approver is also its requester is not refused by a constraint.

**D5. Owners and admins can read what is said to assistants.** They answer for what an assistant does in the company's name, so they need to see what it was asked. This is bounded:

- Only messages written from this version on. The earlier page promised "Only you see these", so each message now carries whether it was written under the new notice, and the older ones stay private for good.
- Every box a message is typed in says that owners and admins can read it.
- Only on work the reader can open. An owner or admin who is not on restricted work finds neither the conversation nor its number.
- Each opening is written in the audit record in the same transaction as the read, so there is no reading without a record. The record names the person and the work, and none of the words.
- The list of people shows counts and times, and no titles.

**D6. The microphone only fills the box.** On the web, speech uses the browser's own recognition, which sends the sound to the browser's maker. So it is off until an owner or admin turns it on, the page says who handles the sound, and the words go in the box for the person to read before they press Send. Nothing is recorded or stored.

**D7. A voice message is repeated back before anything is done.** In Telegram, `/ask` starts your assistant. A voice message is turned into words by a speech service the operator sets up, is written back, and waits for `/yes`, for ten minutes and once. The company's switch is checked before the sound is fetched. The sound is never stored. The platform worker may write the person's words into a run only while that person's own command is waiting, and only exactly those words. Answers are never sent to Telegram.

**D8. Editing a draft keeps the run.** Changing an email makes a new message with a new approval, and the old one can never be sent. The run's waiting step is pointed at the new one in the same transaction, so the assistant goes on and ends with a receipt. The database lets a person do that only for their own waiting email, and only to a message that replaces exactly the one it had.

**D9. An ordinary piece of work.** A request makes a work item, named by its first line. It is found, shared, exported and erased like any other, and "everyone in the company" or "only me, owners and admins" is its existing privacy level.

**D10. Home says nothing about it until it is there.** On the standard Home the box appears once the company has chosen an assistant. Until then that Home is as it was, and a decision waiting for someone still comes first. "My assistant" in the menu says what is missing and, to an owner or admin, where to set it up.

## What it cannot do

- A person cannot have two assistants, or change what theirs may do.
- It does not act without being asked. Rules and repeating work do that (ADR-047, ADR-070).
- The speech service is one for the whole server.
- The bot answers in English only.

## Not proven

Unit tested: who may approve their own, the request's name and class, the bot's commands, reading a voice message, and the settings. Migrations 0936 and 0937 have never been run here. The database rules have a test file for CI. No real model, email account, microphone or speech service has been used. The Uzbek and Russian need a native speaker.
