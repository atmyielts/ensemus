---
title: Searching your company
audience: user
area: knowledge
tickets: [UX-22, KNOW-02, SEC-03]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/search/page.tsx, apps/web/src/components/workspace-search.tsx, packages/application/src/knowledge/company-search.ts, tests/integration/client-project-person-team-pages.test.ts, tests/integration/knowledge-company-search.test.ts, apps/web/src/lib/jump.ts]
tests: [tests/unit/chat-first-workspace.test.ts]
---

# Searching your company

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Search** finds things by name across your organization, and words inside its documents.

## Search

Press **Search** at the top of any page, type a name, a word or a phrase, and press **Search**. Each result says what it is and leads to its own page.

While you type, pages of the menu and your latest conversations with that name are listed under **Go straight to**. Press one to open it. Ctrl+K, or Cmd+K on a Mac, opens the search from the keyboard.

It finds work, clients, projects, people, teams, custom records, facts and passages in documents. An archived client or project is still found, and is marked **Archived**.

## What you see

Only what you could already open. A client, a piece of work, a record or a document that is not shared with you does not appear, and nothing says that something was left out. A fact appears only when you can see what it is about and every source behind it.

## What it will not do

- It does not search email addresses, notes or the messages in an approval.
- It shows a limited number of the best matches. Use a more exact word if what you want is missing.

## When it finds nothing

**Nothing matches that search** means there is no match among the things you can see. Try a shorter word, or part of a name that is a whole word.

## What another organization can see

Nothing. Two organizations can use the same names, and each finds only its own.
