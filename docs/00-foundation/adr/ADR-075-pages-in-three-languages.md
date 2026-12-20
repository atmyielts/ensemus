# ADR-075: The whole product in three languages

**Status:** Accepted for build, not yet seen on a running system. Migration 0935. NEEDS A NATIVE SPEAKER: the Uzbek and Russian were written and edited by AI agents, and nobody who speaks either language from birth has read them.
**Date:** 2026-12-19
**Extends:** ADR-050 (languages)

## Context

ADR-050 translated the menus and the guides. The first version of this decision translated the pages people use most, phrase by phrase. Its words were often literal, one thing had several names, and about half of the product was still in English: settings, automation, assistants, Studio, meetings, records, data, the client portal, the error pages and every email. The choice of language was on the Account page only, so someone who could not read English could not find it.

## Decisions

**D1. The English stays in the page and is the key.** A page asks for `t('Add client')`. Anything without a translation is shown as written, so a gap shows English and never an empty place or a key. In English no dictionary is asked. Where one English word needs two translations, the page names which it means (`t('Owner', undefined, 'responsible')`).

**D2. The browser gets only what it says.** The dictionaries are in files by area under `apps/web/src/lib/words` and are read on the server. A client component is handed its own words and no others, and in English is handed none.

**D3. Counts and dates follow the language.** Russian has three forms after a number and Uzbek has one. Dates are written out in code, because browsers differ in what they know of Uzbek and use its older alphabet.

**D4. Errors keep their codes.** The API still answers with its English codes and titles. A message is translated where a page shows it. A reason code the product knows is shown in plain words.

**D5. What people wrote is never translated.** Names, titles, comments, file names, IDs and codes go in as values, and a value is never looked up.

**D6. A page still in English says so.** When another language is chosen, an organization page that is not translated is marked `lang="en"`, so a screen reader reads it as English and a browser can offer to translate it. The list of translated pages is in `apps/web/src/lib/translated-routes.ts`, and now holds every organization page.

**D7. A test holds the dictionaries to the source.** `tests/unit/app-words.test.ts` reads every phrase the pages ask for. Each needs both languages, the same placeholders and, after a count, three Russian forms. An entry nobody asks for, or one written twice, fails. So does a page that shows English without asking for its words.

**D8. Terms come first.** `docs/00-foundation/05-terms-in-three-languages.md` says what each thing is called in the three languages, which words to avoid and how to address people (siz, вы). The words are those used in offices, not literal translations of the English, and not technical ones where a plain one exists. A new phrase follows the list; a new term is added to it first.

**D9. The switch is on every page.** It stands beside the theme button: in the sidebar and the mobile menu, beside the name on sign-in, sign-up, setup, invitation and public pages, and in the client portal. It is a form in a native panel, so it works with scripts off and by keyboard, and it returns the person to the page they were on (`samePagePath` accepts an address on this site only). The choice on the Account page stays.

**D10. The choice belongs to the person.** The cookie still decides what a browser shows. A signed-in person's choice is also kept with them (`identity.users.language`, migration 0935, empty until they choose), and signing in with a password, with a code or by setting up an organization brings it to a browser that has none. A browser where a language was already chosen keeps it. If it cannot be stored, the page still changes and a line is logged.

**D11. Emails and alerts follow the person.** `packages/domain/src/mail-words.ts` holds their words the same way. The mailer may read that one column. An invitation is in the language of the invited address if it has an account. Anyone who has not chosen gets English, as before.

**D12. The translated guides name what is on the screen.** Buttons, headings and messages are quoted in the language of the guide, word for word as the product shows them.

## Left open on purpose

- **In English:** the replies of the Telegram bot, the text a browser shows when a push alert arrives without its own, and the description an installed app gives itself. None of them knows the reader's language.
- **Signing in through a company account** does not bring the stored language to a new browser. The person chooses it once there.
- **Words that come from outside stay as they came:** names of products, fields and actions of a connected system, and codes an operator typed.

## Not proven

- That a translation reads well or uses the right word.
- That longer Russian text fits every place. No page was looked at in a browser here. `tests/browser/specs/languages.spec.ts` checks the main pages on a phone for overflow and accessibility.
- That a screen reader changes voice on a page marked as English.
