---
title: People and teams
audience: user
area: start
tickets: [UX-15, CONNECT-08]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/people/page.tsx, apps/web/src/app/o/[organizationId]/people/[membershipId]/page.tsx, apps/web/src/app/o/[organizationId]/people/teams/[teamId]/page.tsx, packages/application/src/person-pages.ts, packages/application/src/team-pages.ts, apps/web/src/components/confirm-form.tsx, apps/web/src/server/work-actions.ts, apps/web/src/lib/messages.ts, packages/application/src/people.ts, packages/application/src/work.ts, packages/domain/src/policy.ts, tests/stack/product-flows.test.ts, packages/application/src/directory-plan.ts, packages/domain/src/workspace-suites.ts]
tests: []
---

# People and teams

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**People and teams** shows who is here, and how they are organized. Its tabs are **People**, **Teams** and, for owners and admins, **Invitations**.

## Who can do what

| | Member | Admin | Owner |
|---|---|---|---|
| See names, access and who is active | Yes | Yes | Yes |
| See email addresses | Only their own | Yes | Yes |
| Create work, clients and projects | Yes | Yes | Yes |
| Invite people | No | Yes | Yes |
| Change access, disable people and bring them back | No | Not owners | Yes |
| Make someone an owner | No | No | Yes |
| Manage teams | No | Yes | Yes |
| Choose who someone reports to | No | Not for owners | Yes |
| Choose a new owner for restricted work they cannot see, when its owner was disabled | No | No | Yes |

## Members

Each member shows their name and their access, and **Disabled** if they have been disabled. If you cannot manage them, you see their access as text. An admin looking at an owner sees **Only an owner can change this**. If there is only one owner, admins and the owner see **The only owner, so this stays as it is** instead, and that owner cannot be changed or disabled until there is another.

### Open someone's page

Select a person's name, here or wherever it appears as an owner. Their page shows their access, their teams, what they are responsible for, and what is waiting on them. Members see only the teams they share with that person. It holds only work and clients you can see yourself.

### Choose someone's manager

Owners and admins choose under **Reports to** on that person's page, and press **Save manager**. Each person has one manager or none. Two people cannot report to each other, directly or through others.

A workflow can ask for the approval of the manager of whoever started it. If that person has no manager, or the manager has left, the step waits and says so until one is chosen. Being a manager gives no access to anything.

### Change someone's access

Choose **Owner**, **Admin** or **Member** next to their name, and press **Save**. An admin is not offered **Owner**.

Moving someone to **Member** withdraws the invitations they made. Any review they can no longer see closes.

### Disable someone

1. Press **Disable** next to their name.
2. Tick the box. It says they lose access on their next click, the invitations they made stop working, and open reviews they were asked for close.
3. Press **Disable** again.

It takes effect on their next click. A new invitation does not bring them back. Only the steps below do.

### Bring someone back

1. Press **Bring back** next to their name. It appears only for someone who is disabled, and an admin does not see it for an owner.
2. Tick the box. It says what they get back and what stays off.
3. Press **Bring back** again.

They have the same access, teams and work as before. They are signed out everywhere first, in their other organizations too, and sign in again.

What could act for them stays off. Their API keys are revoked for good. Their [rules](rules.md), [shared inboxes](shared-inboxes.md) and [repeating work](repeating-work.md) are paused until someone turns them on. Invitations they made and reviews that closed do not come back. If you cannot see their restricted repeating work, it is not paused, so ask them to check it.

## Work whose owner was disabled

This appears for owners and admins when there is such work. It says **Each of these needs someone new to answer for it.**

- Work you can see is listed by title. Open it and use **Hand over to**.
- **Restricted work** you cannot see appears only to organization owners, with no title. Press **Choose a new owner**, choose under **New owner**, tick the box, and press **Make them the owner**.

Choosing a new owner this way shows you nothing about the work, and you still cannot open it unless you chose yourself. It goes in the audit log, and any other owners are told.

## Teams

Open the **Teams** tab. Owners and admins can create and arrange teams.

- To create one, fill in **Team name**, choose a team under **Inside another team (optional)** if it sits inside one, and press **Create team**.
- To add someone, use **Add to** and the team's name, then press **Add**.
- To take someone off, press **Remove** next to their name.
- To move a team, use **Move** and the team's name, choose a team or **No parent team**, and press **Move**.

- To rename a team, select its name, open **Rename**, and press **Save name**.
- To delete one, select its name. **Delete this team** lists what happens: the people on it stay, teams inside it move up, and documents shared with it stop being shared with it. Press **Delete**, tick the box, and press **Delete team**. This cannot be undone.

Everyone sees which teams there are, how they nest, and how many people each has. Who is on a team is shown only to the people on it, and to owners and admins.

## What it will not do

- **A team gives no access to work.** Access comes from a work's sensitivity, and from being its owner or on it. See [Work Units](work-units.md).
- You are not offered **Disable** next to your own name.
- An organization always keeps at least one active owner.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| An organization must keep at least one owner. | This would leave no active owner | Make someone else an owner first |
| You do not have permission to do that. An owner or admin can change what you may do. | Your role cannot do this. An admin cannot change an owner, for example | Ask an owner |
| A team cannot sit inside itself or inside one of its own teams. Choose a different parent. | This would make a loop of teams | Choose a different parent |
| Someone cannot report to themselves, or to anyone who reports to them. | This would make a loop | Choose a different manager |
| This team comes from your directory, so it changes only there. | It mirrors a Google or Microsoft group | Change the group at the provider |
| Your company directory turned this person’s access off, so nothing was changed here. Turn them on again in the directory. | Directory sync removed them, and only it can undo that | Turn them on in the directory |
| Your plan has no room for another active person, so nobody was brought back. Disable someone else first, or ask an owner about a larger plan. | The plan counts active people, and it is full | Make room, or ask an owner about the plan |
| Please check the details and try again. | The box was not ticked, the name is empty or too long, or the person is disabled or is not in this organization | Check the form, and try again |
| We could not find that. It may have been removed, or it is not shared with you. | That person or team no longer exists here, or is not in this organization | Reload the page |

## What another organization can see

Nothing here. Members, teams and invitations are visible only inside their own organization. A form that names a person or a team from another organization is refused with one of the messages above, and the answer is the same whether or not they exist.

## Teams mirrored from a provider

A connected Google Workspace or Microsoft 365 directory can mirror groups as teams. Sync controls their membership; change the source group rather than editing its mirrored team. People in groups inside a group are included, up to five levels down. Access changes take effect after a successful sync, and revoking the connection removes its mirrored teams.
