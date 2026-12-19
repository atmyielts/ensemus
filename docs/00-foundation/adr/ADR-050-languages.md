# ADR-050: Uzbek and Russian

**Status:** Accepted for build, not yet seen on a running system. No migration. Translations need a native speaker's review.
**Date:** 2026-12-18

## Context

Ensemus starts in Uzbekistan, where people work in Uzbek and Russian. Every page was written with its English in place and there was no language support at all.

## Decisions

**D1. A choice per person, kept in the browser.** A plain cookie (`ensemus_lang`: en, uz or ru), set from the Account page by a signed-in person. It holds no secret and grants nothing; anything unknown is English. No database change.

**D2. English is the source, and nothing is guessed.** `say(language, english)` returns a translation only where one exists, otherwise the English. The page's `lang` attribute follows the choice.

**D3. The navigation first.** The sidebar, the mobile menu and the words around them are translated now: they are on every page. Pages are translated one by one after that, each adding its phrases to both dictionaries; a test keeps the two languages covering the same phrases and every sidebar label translated.

**D4. Uzbek in Latin script,** with ʻ (U+02BB) in oʻ and gʻ.

## Consequences

- Until more pages are translated, a page can mix a translated menu with English content. The Account page says so.
- A native speaker should review both dictionaries before launch.
- Error messages, page text and emails are later steps.
