---
title: Clients and projects
audience: user
area: work
tickets: [UX-16]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/clients/page.tsx, apps/web/src/app/o/[organizationId]/clients/[clientId]/page.tsx, apps/web/src/app/o/[organizationId]/clients/[clientId]/access/page.tsx, apps/web/src/app/o/[organizationId]/projects/[projectId]/page.tsx, packages/application/src/client-pages.ts, packages/application/src/project-pages.ts, apps/web/src/app/o/[organizationId]/work/page.tsx, apps/web/src/components/new-work-form.tsx, apps/web/src/server/work-actions.ts, packages/application/src/people.ts, packages/application/src/work.ts, packages/domain/src/policy.ts, tests/stack/product-flows.test.ts, apps/web/src/lib/messages.ts]
tests: []
---

# Clients and projects

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Clients and projects** shows who the work is for, and how it is grouped. Everyone in the organization can open this page and add to it. Each person sees only the clients they may see.

## Add a client

Fill in **Client name**, up to 200 characters, and press **Add client**. A client is a name. It holds no contact details. Choose **Who can see this client** as you add it. You become its owner.

## Open a client

Select its name. Its page shows its owner, who can see it, its projects, its open work, and the documents and people linked to it. You see only the work and documents you can already see.

Only its owner can change a client. Under **Change this client** they can:

- **Rename** it.
- **Change who can see it.** Choose, then press **See who this affects**. The page names everyone who gains or loses sight of it. Nothing changes until you tick the box and confirm.
- **Hand over to someone else.** They decide who sees it from then on. You go on seeing it as a named person, until they remove you.
- **Archive** it, or bring it back.

To let in particular people, press **Choose named people**.

If a client's owner was disabled, an owner or admin who can see the client is offered **Choose an owner**.

## Add a project

Fill in **Project name**, up to 200 characters. If there are clients, choose one under **Client (optional)**, or leave **No client**. Press **Add project**.

## Put work in a project

When you create work, choose the project under **Project**. It is shown when there are projects. See [Work Units](work-units.md).

A work's page shows its **Project**, with the client's name if it has one.

## See a project's work

Select a project's name. Its page shows what is due next, its open work, and how much work has each status. Anyone who can see a project can rename it, move it to another client, or archive it. Moving it can change who sees it, so the page names them first. Only the owner of a confidential or restricted client can move a project away from it.

Press **See all its work** for the rest. **Work** opens with **Showing work in** and the project's name. It lists only work you can see. **Show all work** goes back to everything. You can also use the **Status** filter on this list.

## Archive a client or a project

Archiving takes it out of lists and choices. Nothing is deleted, and the same people can still read it. Work has to be finished or stopped first, and the page lists what is open. Archiving a client puts its projects away with it.

Press **See archived** on **Clients and projects** to find it again, open it, and choose **Bring it back**.

## What it will not do

- It has no way to delete a client or a project. Archive it instead.
- You cannot move work into or out of a project after creating it.
- A project gives nobody access to its work. Who can see work depends on its sensitivity, and on who is on it. If the project is for a client, anyone who cannot see that client cannot see the work either. Restricted work in a project stays hidden from those not on it. If open work you cannot see is in a project, archiving goes ahead and does not tell you about it.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| Please check the details and try again. | The name is empty or too long, or the form for new work named a project this organization does not have | Check the name, and reload the page |
| Some of this client’s work is still open, so it was not archived. | Someone added or reopened work since you opened the page | Finish or stop the work listed there |
| That project is archived, so nothing was changed. | The project, or its client, was put away | Bring it back, or choose another |
| Someone else changed this first. | It changed after you opened the page, or the people affected did | Read the page again, then decide |
| We could not find that. | It was removed, or it is not shared with you. The answer is the same for both | Ask whoever gave you the link |
| No work matches this filter. | No work in this project, or none that you can see | Choose **Show all work** |

## What another organization can see

Nothing. Each organization has its own clients and projects, and two organizations can each have a client of the same name without seeing the other. A form that names a client or project from another organization gets the same answer as for one that does not exist.
