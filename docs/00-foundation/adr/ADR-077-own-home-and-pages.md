# ADR-077: A Home and pages of one's own

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: who can read and change a page (migration 0938).
**Date:** 2026-12-20
**Extends:** ADR-022 (PostgreSQL isolation), ADR-072 and ADR-075 (words in three languages)

## Context

Home was the same for everyone. People use Ensemus for different things, and the owner asked for a Home each person makes their own: calm, few words, shaped by the person. Nothing that works today may change for someone who never touches it.

## Decisions

**D1. One idea, one table.** A page is an ordered list of blocks. Everyone has one page of kind `home` and can make up to 50 of kind `page`. Both are rows in `experience.pages` and are drawn by the same code.

**D2. A page keeps no results.** It stores which blocks it has, the text of notes, the places of shortcuts and the ID of a record type. What a block shows is read when the page is opened, for whoever opens it, by the service behind that block's own page. So a shared page shows each reader only what they could open themselves, and a block can never show more.

**D3. A block that cannot be shown says one line.** "Not available" is the same whether the thing is gone or closed to this reader. A shortcut the reader's own menu does not have is left out. A block this version does not know is skipped and the rest of the page stays.

**D4. The standard Home is not stored.** Until someone changes theirs there is no row, and Home draws the sections it has always had, with the same markup and addresses. Going back deletes the row. So a later change to the standard Home reaches everyone who never changed theirs.

**D5. Private by default, and private from admins.** Only its own person reads a private page. An owner or admin of the company gets the same "not found" as anyone. A page can be shared with the whole company to read. Nobody but its person changes it, and a Home is never shared. Hidden blocks are left out of what others see.

**D6. The database holds the same rules.** Only a signed-in person at the web login reads or writes pages. A row's owner, kind and ID can never be updated. Each update must raise the version by exactly one. At most 40 blocks and 64 KB are checked in both places. Workers and assistants read nothing.

**D7. Changes are small and checked.** Arranging is checked against the page's version. A note is checked against the text it started from, so moving a block elsewhere does not refuse what someone typed. A refused note comes back with what was typed and what the note says now.

**D8. A note is text.** Headings, lists and to-dos are read from simple signs at the start of a line, and React writes every word as text. No HTML, no links and no images are read from it.

**D9. Buttons, not dragging.** Every change is a button in a form. It works with a keyboard, a screen reader, a phone and no JavaScript. Dragging can be added on top later.

**D10. What is on the record.** Sharing a page, stopping, and deleting a shared page are audited. Changes to a private page are not, because that record would tell admins about something private.

**D11. Erasure, restore and export.** The table is adopted as 0900 asks, so a company's erasure removes it and a restore counts it. It is listed as private and left out of the company's export, since the export is an admin's.

## Left open on purpose

- **A shared page outlives its person's access.** When they are disabled it stays readable, and nobody else can change it or stop sharing it.
- **Nobody can take their own pages away as a file.** The company's export leaves them out, and there is no personal one.
- **Sharing with a team or one person, editing together, and pages inside pages.** None is built.

## Not proven

Unit tested: what a block may be, one change to the list, the standard Home, which blocks an address shows, how a note is read and ticked, and where a shortcut may lead. Migration 0938 has never been run. The row rules, the versions and the limit have a test file for CI's database, and arranging, the note, sharing, 375 pixels, both themes and no JavaScript have a browser spec. Neither has been run. The Uzbek and Russian need a native speaker.
