---
title: Your own Home and pages
audience: user
area: start
tickets: [UX-12]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/page.tsx, apps/web/src/app/o/[organizationId]/pages/page.tsx, apps/web/src/app/o/[organizationId]/pages/[pageId]/page.tsx, apps/web/src/components/pages/customize-blocks.tsx, apps/web/src/components/pages/page-blocks.tsx, apps/web/src/components/pages/note.tsx, apps/web/src/server/page-actions.ts, packages/application/src/pages.ts, packages/domain/src/pages.ts, packages/database/migrations/0938_own_pages.sql]
tests: []
---

# Your own Home and pages

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can arrange **Home** your way, and make more pages of your own under **Pages**. Both are made of blocks.

## Change your Home

1. Open **Home** and press **Customize**. On a phone it is the sliders icon beside **New work**.
2. Use the arrows to move a block, the eye to hide or show it, and the cross to remove it.
3. To add one, choose it under **New block** and press **Add**.
4. Press **Done**.

To undo everything, open **Customize**, choose **Back to the standard Home** and confirm. Your blocks and notes on Home are deleted.

## Blocks

| Block | What it shows |
|---|---|
| **My work** | Your work, with its three tabs |
| **Since you were last here** | What is new for you |
| **Across the company** | At most three things that need someone |
| **Your decisions** | What is waiting for you to decide |
| **Shortcuts** | Up to 12 places of Ensemus that you tick |
| **Note** | Your own text |
| **Custom records** | The latest records of one type |
| **Recent clients** | The five newest clients you can open |
| **First steps** | A welcome by name, and buttons for what people most often come to do. It is written in the language you chose |

## Write a note

Press **Edit** under the note, type, and press **Save**. Start a line with one of these:

- `#` and a space for a heading, or `##` for a smaller one
- `-` and a space for a list
- `[ ]` and a space for a to-do. Press it on the page to tick it

## Make a page

1. Open **Pages**, type a name under **New page** and press **Add**.
2. To let others read it, press **Customize**, choose **Everyone in the company** under **Who can read it**, and press **Save**.

A new page is private. Nobody else can open it, and that includes owners and admins. Others can read a shared page but not change it, and they do not see the blocks you hid. Each reader sees only the work, clients and records they can open themselves.

To remove a page, press **Customize**, then **Delete page**, and confirm. It cannot be brought back.

## What it cannot do

- You cannot share your Home, or share a page with only some people.
- Two people cannot edit one page.
- A note holds no pictures, files or links.

## When something is missing or refused

| You see | What it means | What to do |
|---|---|---|
| **Not available** | What the block shows is gone, or is not open to you | Remove the block, or ask whoever manages it |
| Someone else changed this first. Check the latest version and try again. | The page or note was changed in another window | For a note, what it says now is shown above what you typed. For anything else, reload |
| You already have as many pages as one person can. Delete one you no longer use. | You have 50 pages | Delete one |
| Page not found. This page does not exist, or you do not have access to it. | The page was deleted or is private | Ask its author |

## What another organization can see

Nothing. Your Home and pages belong to one organization, and another organization cannot open them.
