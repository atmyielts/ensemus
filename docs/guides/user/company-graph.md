---
title: The company graph
audience: user
area: knowledge
tickets: [KNOW-06]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/knowledge/graph/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/layout.tsx, apps/web/src/server/knowledge-api.ts, packages/application/src/knowledge/graph.ts, packages/domain/src/knowledge.ts, packages/domain/src/policy.ts, tests/integration/knowledge-graph.test.ts, tests/browser/specs/knowledge.spec.ts]
tests: [tests/integration/knowledge-graph.test.ts, tests/browser/specs/knowledge.spec.ts]
---

# The company graph

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

The company graph shows how records are connected: which project a piece of work belongs to, who is responsible for it, and which team they are in. In the product it is called **Related records**. It is a list, not a drawing.

## See what is connected

Everyone in the organization can open it.

1. Open **Knowledge**, then **Related records**.
2. Under **Start from**, choose a document, a piece of work, a person or a team.
3. Press **Show related records**.

Under **Connected records** you get a list that goes up to three steps from where you started. Each entry shows its kind, such as **Client**, **Project**, **Person**, **Team**, **Work** or **Source**, and how many steps away it is.

Expand **How they are connected** to read each link in words.

Select a record in the list to start again from that one. This does not open the record itself. To open it, go to its own page or use [Searching your company](search.md).

## Start from a client or project

Clients and projects are not offered under **Start from**. Choose a piece of work that belongs to the project. The project and its client then appear in the list, and you can select either one.

The list under **Start from** also does not hold everything in a large organization. It offers only the first page of your documents and of your work. If what you want is not there, start from something near it, such as the person responsible.

## Where the links come from

You do not draw them. They follow from what people already recorded:

- The client a project belongs to, and the project a piece of work belongs to.
- Work that is part of other work.
- The person accountable for a piece of work, and whoever it is assigned to.
- The teams people are in, and teams inside other teams.

When one of these changes, the links change with it. To correct a link, correct the record it comes from. See [Clients and projects](clients-and-projects.md), [People and teams](people-and-teams.md) and [Work Units](work-units.md).

Other links, such as one from a document to a client, can be added only through the [public API](public-api.md), by an owner or admin. No page does it. A document you upload is therefore not connected to anything at first, even when its text names a client.

## What you can see

You only see records you are allowed to open. A record you cannot see is left out, along with everything that can be reached only through it. The page does not say that something was left out, so two people who start from the same record can get different lists.

## What you may see instead

| What you see | What it means |
|---|---|
| **Nothing connected yet** | Nothing you can see is connected to this record |
| There are more connections than fit here, so only the closest ones are shown. | More is connected beyond three steps, or beyond 200 records. Select a record nearer to what you want and start from there |
| We could not find that. It may have been removed, or it is not shared with you. | The record is gone, or you can no longer see it |

## What it cannot do

- It does not read your documents to work out connections.
- It does not show how things were connected in the past.
- You cannot filter by kind, go further than three steps, or save or download the list.
- Nothing is sent to an AI model when you use it.
