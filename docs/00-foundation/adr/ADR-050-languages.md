# ADR-050: Uzbek and Russian

**Status:** Accepted for build, not yet seen on a running system. No migration. Translations need a native speaker's review.
**Date:** 2026-12-18
**Extended by:** ADR-075, which translates the pages and emails, puts the choice on every page and keeps it with the person

## Context

Ensemus starts in Uzbekistan, where people work in Uzbek and Russian. Every page was written with its English in place and there was no language support at all.

## Decisions

**D1. A choice per person, kept in the browser.** A plain cookie (`ensemus_lang`: en, uz or ru), set from the Account page by a signed-in person. It holds no secret and grants nothing; anything unknown is English. No database change.

**D2. English is the source, and nothing is guessed.** `say(language, english)` returns a translation only where one exists, otherwise the English. The page's `lang` attribute follows the choice.

**D3. The navigation first.** The sidebar, the mobile menu and the words around them are translated now: they are on every page. Pages are translated one by one after that, each adding its phrases to both dictionaries; a test keeps the two languages covering the same phrases and every sidebar label translated.

**D4. Uzbek in the 2021 Latin alphabet,** as the owner asked: ó, ǵ, ş and ç, in place of oʻ, gʻ, sh and ch. The dictionary, the language's own name (Ózbekça) and the guides all use it, and the checks refuse the older letters in either place.

**D5. The help guides, whole.** Each guide the product shows has an Uzbek and a Russian version in `docs/guides/uz` and `docs/guides/ru`, compiled into the same module, and Help shows the chosen one. A translation is the same guide block for block, and `check:guides` refuses one that is not, so a heading keeps its English address and every link still works. Buttons and messages are quoted as the product shows them in that language (ADR-075; they were in English with the meaning in brackets while the product was). The Uzbek guides use the alphabet in D4, so a menu name is spelled the same in the menu and in the guide.

**D6. The bundled fonts cover all three languages.** Each font role also has self-hosted extended Latin and Cyrillic files, which the browser fetches only for a page that needs them, so English pages load what they did before. Space Grotesk has no Cyrillic: Russian headings take it from IBM Plex Sans, whose capitals are the same height. None of the fonts has ǵ as one letter, so the browser builds it from g and the combining acute in the Latin file.

## Consequences

- A native speaker should review both dictionaries and the guides before launch.
- Changing a guide means changing both translations with it.
- Error messages, page text and emails came later, in ADR-075.
