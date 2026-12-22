# ADR-081: One place for every page

**Status:** Accepted for build, not yet seen on a running system.
**Date:** 2026-12-21
**Extends:** ADR-080 (simpler to use, with nothing removed). Replaces its D1 grouping of the menu.

## Context

The owner asked for the product to be categorized and layered, so that people can use it without reading a guide.

ADR-080 grouped the menu, but the groups still followed how Ensemus was built. Assistants alone were in five places: My assistant, Assistant work, Automation, Automation Studio and Administration. A payment link for a client was under Automation. An owner saw 20 entries at one level, and the pages inside two of them could be found only by opening those.

## Decisions

**D1. Three levels, the same everywhere: a group, an area, a page.** An area is named after what it is about: Work, Clients and projects, Knowledge, Assistants, Automation, Administration. An area opens in the menu to show its pages. The area somebody is in is open by itself, which needs no script. With scripts, any other area can be opened without leaving the page.

**D2. A page has one place.** It is under the thing it helps with, whatever part of the product it was built in. Client portal, contract templates, payment links and shared inboxes are under Clients. Approval rules are under Approvals, and digests under Inbox. Addresses do not change, so links and bookmarks keep working. The one page listed twice is People, which Administration also links to.

**D3. One list decides it.** The menu, the path in the header, the search, the Automation page and "What you can do" read the same list. The longest matching address names a page's place, so a page cannot be in two areas or in none. Tests hold every feature a role may open to a place in that role's menu.

**D4. "What you can do" shows everything on one page.** First what people come to do, said as doing it: give someone a task, add a client, invite a colleague. Then every area with its pages and one line on what each is for. A person sees only what they may open.

**D5. The way back goes up one level.** The link at the top of a page leads to its area, and the header shows the same path.

**D6. On Home, what needs a decision comes before what cannot answer yet.** On a Home nobody has arranged, the assistant follows the work until the company has one switched on. A Home somebody arranged keeps their order.

## Consequences

- An owner sees 16 entries at the first level instead of 20, and can open any page in the menu in two presses. Nothing was removed.
- There is no database change and no new permission. Each page still checks for itself.
- The guides in all three languages say where each page is now.
- Whether the names are the ones people would use is not proven. That needs people who have not seen Ensemus before.
