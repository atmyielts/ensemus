# ADR-083: Conversations first, and tables you can edit

**Status:** Accepted for build, not yet seen on a running system.
**Date:** 2026-12-21
**Extends:** ADR-081 (one place for every page), ADR-082 (an assistant you talk to), ADR-054 (records).

## Context

A second version of the product, drawn separately as screens on made-up data, had ideas ours lacked: conversations in the menu, tables that are worked in and not only read, tasks split by who asked whom, a question that goes to a colleague, and a jump to any page. The owner asked for its ideas and layout with our own fonts, colours, logo, icons and components.

## Decisions

**D1. Ideas and layout only.** No colour, font, logo, icon or component was taken over, and `design-system.css` is unchanged. Everything new works on the real services, with the permissions that were there.

**D2. Conversations are in the menu,** under the pages used every day: a button for a new one, then the latest by day in the reader's own time zone. The conversation itself is one column. The full list stays under it.

**D3. Records are a table to work in.** Every column shows. A cell opens in place and saves through the same service, checks and version as the record's own form, and the last change can be undone. A refused save says why and can always be left.

**D4. Filters, groups and totals are asked of the database with the reader's own access.** A total or a group size never counts a record the reader may not see. There are at most 6 conditions, each checked against its column first, and a value is always a parameter. Only indexed fields can be sorted by, as before.

**D5. The choices are in the address.** They work without scripts, survive a reload and can be sent on. A hidden column is a personal choice and not a protection, and the guide says so.

**D6. A few ready-made tables.** They create an ordinary record type, at the Internal level, in the language of the person who presses.

**D7. My tasks** shows open work the person owns, and open work they created that someone else owns.

**D8. A question without an answer can go to a person.** It becomes ordinary work with the question's own privacy level. When the owner of a piece of work comments on it, the person who created it is told, if they can still read it.

**D9. Search jumps.** It matches only pages the menu already shows this person, and their own latest conversations. The search page is unchanged.

## Consequences

- No database change and no new permission.
- Not built: columns hidden for a role, records limited to their owner by a rule, a history of every cell, and columns that hold money, a person or a link to a record.
- Also not built, because they would only pretend: agents that post to social networks, and skills that make pictures.
- The two versions remain separate repositories.
