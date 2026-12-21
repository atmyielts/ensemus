# ADR-084: The other version's layout, with our own elements

**Status:** Accepted for build, not yet seen on a running system.
**Date:** 2026-12-21
**Extends:** ADR-083 (conversations first), ADR-081 (one place for every page), ADR-079 (everyone's assistant).

## Context

ADR-083 took ideas from the second version of the product. The owner then asked for its layout one to one, still with our fonts, colours, logo, icons and components, and with every feature of ours kept.

## Decisions

**D1. The menu.** At the top, New chat and Search. Then what people do every day, the company's tables by their own names, the company itself, and conversations by day at the bottom, which scroll by themselves. What the other version does not have is under More, so nothing of ours is lost. If the tables or the conversations cannot be read, the menu leaves them out and every other page still opens.

**D2. An area's pages are tabs under its title.** They come from the same list as the menu, the header's path and the search, so the four cannot disagree. No area opens inside the menu any more, and Knowledge has one row of tabs instead of two.

**D3. Everybody starts in the chat.** Signing in, creating a company, joining one and switching between them all lead there. Home, with its blocks, is under More.

**D4. Work opens on what is on you.** For me, From me and All work are tabs. An address that already asks for a filter opens the whole list, so saved links keep working.

**D5. A table has one row of tools:** filter, sort, group, hidden columns and find by name, and the rest behind three dots. They are one form, and work without scripts.

**D6. People, teams and invitations are three tabs of one page.** All three are in it, and the two not chosen are hidden, so every form is still where it was.

**D7. Activity** has people on the left and what was asked on the right. On a phone the two take turns. It is the page of conversations from ADR-079 D5, with the same permission and the same entry in the audit log each time one is opened.

**D8. Assistants** opens with a card for each thing they have. The cards read the same descriptions as "What you can do".

**D9. First steps show real state.** Each is ticked only when the thing exists, and the list goes away when all of them do.

## Consequences

- No database change and no new permission. One new read lists the names of the tables a person may open.
- Not taken over, because ours has no real service behind them: agents that watch social networks, picture skills, deleting a conversation, ticking a task done from the list, and an assistant asked about a table.
- Our header with the path, the language and the theme stays. The other version has none on a computer.
- Signing in through a company's own identity provider still leads to Home.
