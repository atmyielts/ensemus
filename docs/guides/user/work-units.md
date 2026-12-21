---
title: Work Units
audience: user
area: work
tickets: [WORK-01, WORK-03, UX-13]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/work/page.tsx, apps/web/src/app/o/[organizationId]/work/new/page.tsx, apps/web/src/app/o/[organizationId]/work/[workUnitId]/page.tsx, apps/web/src/components/new-work-form.tsx, apps/web/src/components/edit-work-form.tsx, apps/web/src/components/ui.tsx, apps/web/src/lib/work-view.ts, apps/web/src/lib/messages.ts, apps/web/src/server/work-actions.ts, packages/application/src/work.ts, packages/domain/src/work-unit.ts, packages/domain/src/policy.ts, tests/stack/product-flows.test.ts, tests/stack/pages.test.ts, apps/web/src/components/work-comments.tsx, packages/application/src/work-comments.ts, apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/page.tsx, apps/web/src/components/work/my-tasks.tsx]
tests: [tests/unit/chat-first-workspace.test.ts, tests/integration/record-grid.test.ts]
---

# Work Units

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A piece of work records an outcome, who answers for it, how you will know it is done, and what has happened to it. On screen it is simply called work.

## Create work

Press **New work**. Say what needs to be done and who does it. Nothing starts by itself.

| Field | What to put |
|---|---|
| **What needs to be done?** | A short title. Required, up to 300 characters |
| **Details** | Optional. Any detail someone needs to do this well |
| **Due date** | Optional. The whole of that day, in UTC |
| **Who does it?** | You, unless you choose someone else. They are told at once and answer for it, and you stay on the work |
| **Project** | Optional. Shown when there are projects |
| **Who can see this** | The sensitivity of this work and its files, explained below. **It cannot be changed afterwards** |
| **Done when** | **Someone attaches a file**, **A reviewer approves**, or neither. See [Evidence and completing work](evidence-and-completion.md) |
| **How it gets done** | **Add a checklist and arrange the checking for me**, if you want it |

The last three are under **Who can see it, and when it counts as done**. Unless you change them, everyone in your company can see the work, and whoever does it says when it is done.

Press **Create work**. If it is refused, what you typed stays in the form and the field at fault is named.

## Who can see it

| Sensitivity | Who can see it |
|---|---|
| **Public** | Everyone in this organization. Nothing in it is secret |
| **Internal** | Everyone in this organization |
| **Confidential** | The people on this work, plus organization owners and admins |
| **Restricted** | Only the people on this work. Owners and admins cannot see it unless they are on it |

**Public** does not mean public outside your organization. Files have the same sensitivity as their work. Work in a project for a client is also hidden from anyone who cannot see that client.

## Who can do what

- **The accountable owner** answers for the work. There is always exactly one.
- **People on this work**, listed under **Also on this work**, can work on it, move it along, attach files and ask for a review. They can take themselves off.
- **Organization owners and admins** who can see it can do what the accountable owner does, except **Confirm this is done**.
- **Anyone else who can see it** can only read it and comment on it, and sees no **Next step**.

Only the accountable owner, or an owner or admin who can see it, can use **Hand over to**, **Add someone**, **Remove** and **Stop this work**. The person who created the work is on it, and is removed like anyone else.

## Statuses

| Status | What it means | What you can press |
|---|---|---|
| **Waiting to start** | Not started | **Start now**, **This is done**, **Mark ready** under **Other steps**, **Stop this work** |
| **Ready** | Ready, and nothing runs until someone starts it | **Start**, **This is done**, or **Run the plan** and **Start by hand** if it has a plan, **Stop this work** |
| **In progress** | Being worked on | **This is done**, **Send for checking**, **Mark blocked**, **Mark failed**, **Stop this work** |
| **Blocked** | Blocked until someone clears the way | **Start now**, **This is done**, **Mark ready** under **Other steps**, **Stop this work** |
| **Waiting for approval** | Paused for a review | Only the reviewer's decision lets this carry on. **Stop this work** still works |
| **Checking** | Being checked | **Mark done**, **Back to in progress** |
| **Done** | Finished | **Reopen**, with a reason |
| **Failed** | Did not finish | **Try again**, with a reason |
| **Stopped** | Stopped for good | Nothing. It cannot be edited or restarted |

**This is done** and **Start now** take the steps in between for you, and each step is recorded. **This is done** appears once nothing else is needed: what **Done when** asks for is in place, the work waits for nothing, no review is open and no plan is attached. With nothing asked for, only the accountable owner sees it.

**Ask my assistant to help** opens **My assistant** with the work already named. It is not offered on restricted work.

Every status change appears under **History**, with who made it, when, and any reason.

## Edit the details

Open **Edit the details**, change **Title**, **Details** or **Due date**, and press **Save changes**. You cannot edit while the work is paused, **Done** or **Stopped**. Changing the title or details means any review of it has to be asked for again. See [Approvals](approvals.md).

If someone changes it while you are typing, your text stays, and you see **This changed while you were editing. Your text is still below. Saving replaces what is there now:** with what is there now. Press **Keep my text** if it is offered, then decide whether to save.

## Hand it over

Open **Hand over to someone else**, choose a person under **Hand over to**, and press **Change owner**. They are told in their **Inbox**. This also works on finished work, so nothing is left with someone who has gone. A review by someone who can no longer see the work closes.

## Stop it

Open **Stop this work**, say why under **Why is this being stopped?**, tick the box, and press **Stop this work**. This is for good. It cannot be restarted, and any running plan and open review end too.

**Checking** and **Failed** work cannot be stopped directly. From **Checking**, press **Back to in progress** first. From **Failed**, press **Try again** first.

## Run a plan

If you ticked **Add a checklist and arrange the checking for me**, **Run the plan** appears once the work is **Ready**. If the work needs a reviewer, you choose one here. They cannot be you.

The plan adds a checklist file, asks for the review if one is needed, and sends the work for checking. It does not do the work, and it does not mark it done. A person does that once the evidence is in place.

The status changes when the plan actually starts. If nothing has picked it up after a few minutes, Ensemus asks again at its periodic check, about every 15 minutes. Starting by hand instead cancels that request, and whoever asked is told.

## Find work

**Work** opens on what is on you. **All work** lists everything you have access to, newest first, with **Status**, **Done when** and **Due**. The owner is under the title, with the sensitivity unless it is **Internal**. Choose a **Status** and press **Filter** to narrow it. **Next page** shows more.

**For me** is what you own, and **From me** is what you asked others to do. What is late comes first, then what is due today, later, and without a date. What you finished lately is at the bottom.

When someone you gave work to comments on it, you are told in your **Inbox**.

## What it will not do

- It does not decide the work is done. A person does.
- It has no way to delete a piece of work. Stop it instead. See [What happens to deleted content](deleted-content.md).
- You cannot change a work's sensitivity, its project, or how it will be checked after creating it.
- You cannot add people to finished work. You can still take people off it.
- It will not send an email you propose on this page until someone else approves it.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| Someone else changed this first. Check the latest version and try again. | The page was out of date. Your change was not made, and the later change stands | Look at the page again, then redo it |
| That status change is not allowed from where this work is now. Reload to see its current status. | The status cannot go there from here | Use the buttons the page offers |
| That cannot be done while the work has this status. Reload to see where it stands. | It is paused or finished, for example | Wait for the decision, or reopen it |
| You do not have permission to do that. An owner or admin can change what you may do. | You can see this work, but cannot change it this way | Ask its accountable owner, or an owner or admin |
| We could not find that. It may have been removed, or it is not shared with you. | It does not exist, or you may not see it. The answer is the same for both | Ask someone who can see it |
| Page not found. This page does not exist, or you do not have access to it. | The same answer, for a whole page | Ask someone who can see it |
| Please give a reason, so others know why. | Stopping, reopening and trying again each need one | Write a reason |
| Please check the details and try again. | A field is not usable, or a page link is no good. On **Work**, it starts again from the top | Check the form |
| Someone already asked for this plan to run. That request still stands, so there is nothing more to do. | Pressed twice, or by two people | Wait for the status to change |
| You cannot approve your own request. Someone else needs to decide it. | You named yourself as a plan's reviewer | Choose someone else |
| Write what should be true when this is done. It cannot be only spaces. | The outcome is empty | Write it |
| That is not a date. | The due date cannot be read | Choose a date |

## What another organization can see

Nothing. Another organization's members get the same **Page not found** for your work as for something that does not exist, and two organizations can use the same names without seeing each other. Restricted work is hidden in the same way from people inside your own organization who are not on it.
