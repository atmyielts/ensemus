# ADR-080: Simpler to use, with nothing removed

**Status:** Accepted for build, not yet seen on a running system.
**Date:** 2026-12-21
**Extends:** ADR-079 (an assistant for every employee)
**Changed by:** ADR-081, which regroups the menu in D1

## Context

The first people who were shown Ensemus could not tell what to do. "I made myself an assistant, what is this?" was one of the questions. The features were there. The words, the number of steps and the pages that ended in a refusal stood in the way.

The owner was clear about the remedy: every feature stays, and using it becomes simple. Hiding features behind a "more" menu was proposed and turned down.

## Decisions

**D1. Nothing is removed or tucked away.** The menu keeps every entry and gains **Automation**. Entries are grouped by what a person came to do: Every day, Your company, Assistants and automation, Organization, Account. Administration and Automation group their own pages in the same way. Search finds a page by its name or by what it is for, and shows a person only the pages they may open.

**D2. One press may take several steps, and never skips a check.** **Start now** and **This is done** walk the same states as before, in one transaction. Each step passes the same authorization, version check, prerequisites and completion criteria, and each is written to the history. If any step is refused, none of them happens. They never pass a review that is open, and never bring back work that has ended. The single steps are still on the page, under **Other steps**.

**D3. Work can be given to somebody as it is created.** The person is told once, even if the form is sent twice. Whoever wrote it stays on the work.

**D4. The choices most work does not need have a sensible answer.** On the new work form, who can see it and what counts as done sit under one heading that says what they will be if left alone. They are the same choices with the same meaning. The heading opens by itself when a refused form comes back with one of them changed.

**D5. One page switches assistants on.** An owner or admin sees six steps, with the next one ready to press. The page calls the same functions as the studio, so the rehearsal, the review, the checks on the company's own model, the second factor and the publishing rules all apply. An approval is given for the exact text shown, and is refused if the draft changed since. An assistant that may do more than read and draft still needs a colleague's approval. The page holds no state of its own: it reads what exists each time, so leaving halfway loses nothing.

**D6. The assistant box always does something.** When assistants are off, it says why and who can change it, and keeps what was typed as that person's own task.

**D7. No page ends in a refusal alone.** An empty page or a refusal says what it means and what to do next. Where work is chosen, people pick it by title. An address or an ID can still be pasted.

## Consequences

- There is no database change, no new permission and no weaker one.
- Tests cover what one press may and may not do, the notice, and the setup page, for people who may and people who may not. They are written for CI's database run.
- Screens say things differently, so the guides in all three languages were changed with them.

## What this does not decide

Whether an assistant built by Ensemus could be reviewed once by us, in place of each company's own review. That changes who answers for an assistant, and it is the owner's decision.
