# ADR-075: The pages people use most, in three languages

**Status:** Accepted for build, not yet seen on a running system. NEEDS A NATIVE SPEAKER: every Uzbek and Russian phrase is a first pass that nobody who speaks the language from birth has read.
**Date:** 2026-12-19
**Extends:** ADR-050 (languages)

## Context

ADR-050 translated the menus and the guides. Everything inside a page stayed in English, so a person who chose Uzbek or Russian met English at sign-in, in every error and on every piece of work.

## Decisions

**D1. The English stays in the page and is the key.** A page asks for `t('Add client')`. Anything without a translation is shown as written, so a gap shows English and never an empty place or a key. In English no dictionary is asked.

**D2. The browser gets only what it says.** The dictionaries are in files by area under `apps/web/src/lib/words` and are read on the server. A client component is handed its own words and no others, and in English is handed none.

**D3. Counts and dates follow the language.** Russian has three forms after a number and Uzbek has one. Dates are written out in code, because browsers differ in what they know of Uzbek and use its older alphabet.

**D4. Errors keep their codes.** The API still answers with its English codes and titles. A message is translated where a page shows it.

**D5. What people wrote is never translated.** Names, titles, comments, file names, IDs and codes go in as values, and a value is never looked up.

**D6. A page still in English says so.** When another language is chosen, an organization page that is not translated is marked `lang="en"`, so a screen reader reads it as English and a browser can offer to translate it. The list of translated pages is in `apps/web/src/lib/translated-routes.ts`.

**D7. A test holds the dictionaries to the source.** `tests/unit/app-words.test.ts` reads every phrase the pages ask for. Each needs both languages, the same placeholders and, after a count, three Russian forms. An entry nobody asks for, or one written twice, fails.

## Left open on purpose

- **Not translated yet:** people, settings, automation, assistants, Studio, repeating work, meetings, Pulse, search, packs, connections, skills, data, the knowledge source and fact pages, the page that checks one file, the client portal, the top-level error pages and emails.
- **The translated guides still name buttons in English** with the meaning in brackets, except the language guide. Each should name the button now on the screen.
- **A few words inside translated pages stay English:** reason codes, and the Close button of a dialog.

## Not proven

- That a translation reads well or uses the right word.
- That longer Russian text fits every place on a phone. No page was looked at in a browser.
- That a screen reader changes voice on a page marked as English.
