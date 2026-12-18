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

**D5. The help guides, whole.** Each guide the product shows has an Uzbek and a Russian version in `docs/guides/uz` and `docs/guides/ru`, compiled into the same module, and Help shows the chosen one. A translation is the same guide block for block, and `check:guides` refuses one that is not, so a heading keeps its English address and every link still works. Buttons and messages are quoted in English with their meaning in brackets, because the product still shows them in English. The Uzbek guides use the 2021 alphabet (ó, ǵ, ş, ç), as the owner asked. The dictionaries still follow D4, so a menu name is spelled two ways until they move too.

## Consequences

- Until more pages are translated, a page can mix a translated menu with English content. The Account page says so.
- A native speaker should review both dictionaries and the guides before launch.
- Changing a guide means changing both translations with it.
- Error messages, page text and emails are later steps.
