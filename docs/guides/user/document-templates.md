---
title: Document templates
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/documents/page.tsx, apps/web/src/server/document-actions.ts, packages/domain/src/document-templates.ts]
tests: [packages/domain/src/document-templates.test.ts]
---

# Document templates

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can fill in a service contract, an act of completed work or an invoice, in Uzbek or Russian, and save it as a file on a piece of work.

## Make a document

1. On **Work**, follow **Automation** at the bottom of the page, then **Open document templates**.
2. Choose the document and the language.
3. Fill in the fields you know. Empty ones become blanks to fill by hand.
4. Enter the ID of the work to save it on, from the work's page.
5. Press **Save as a file on the work**.

## What to check

Each document is a starting draft. It does not calculate tax, totals or amounts in words. Check it with your lawyer or accountant before anyone signs it.
