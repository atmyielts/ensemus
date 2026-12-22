---
title: Describing an outcome
audience: user
area: agents
tickets: [UX-20]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/compose/page.tsx, apps/web/src/app/o/[organizationId]/compose/[draftId]/page.tsx, apps/web/src/components/experience/compose-form.tsx, apps/web/src/components/experience/preview-form.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/server/experience-actions.ts, apps/web/src/lib/experience-input.ts, apps/web/src/lib/messages.ts, packages/application/src/product/outcomes.ts, packages/application/src/product/experience-authority.ts, packages/application/src/work.ts, packages/contracts/src/experience.ts, packages/domain/src/outcome-composer.ts, packages/domain/src/policy.ts, packages/packs/src/bundled/index.ts, packages/database/migrations/0413_experience_authority.sql, packages/domain/src/outcome-composer.test.ts, tests/integration/outcomes.test.ts, tests/unit/experience.test.ts, tests/browser/specs/experience.spec.ts]
tests: [packages/domain/src/outcome-composer.test.ts, tests/integration/outcomes.test.ts, tests/unit/experience.test.ts, tests/browser/specs/experience.spec.ts]
---

# Describing an outcome

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Say what you want in a sentence, and Ensemus turns it into a draft of a piece of work. You check the draft, change what you like, and decide whether to create the work. Everyone in the organization can use it.

Open **Work** in the menu, then **Work drafts**. You can also press **Write it in your own words** when your **Home** or **Work** page is empty.

The draft comes from simple fixed rules, not an AI model. Nobody else in your organization can read your drafts, including owners and admins.

## Describe it

1. Under **What outcome do you want?**, write what you want, up to 2,000 characters.
2. Check **Today where you are**. Words such as "tomorrow" are counted from this date.
3. Press **Review a private preview**.

This saves a draft. Nothing starts and no message is sent.

## What it picks up from your words

The rules know only English words. If you write in another language, the draft still keeps your text, and you fill in the rest.

| In your text | What the draft gets |
|---|---|
| "today", "tomorrow", "by Friday", "on Friday", "next Friday", or a date like `2026-03-31` | The due date. "Friday" is the next one to come, never today. If there are two different dates, the date stays empty |
| "proposal", "report", "brief", "summary", "document" or "draft" | A requirement that a file is attached |
| "review", "approve" or "approval" | A requirement that a reviewer approves |
| Words that fit one ready-made workflow | A workflow suggestion |

The first line of your text becomes the title. The owner starts as you. **Who can see this** starts as **Restricted**, which means only the people on the work.

## Check and change it

**Saved preview** shows the draft as it is stored, and says what to look at again, such as a missing date. Change it under **Edit the preview**:

- **Work title**, **Outcome** and **Due date (optional)**.
- **Accountable owner**, who can be any active person.
- **Who can see this**. You cannot change it once the work exists. [Work Units](work-units.md) explains each level.
- **Success requirements**, up to 20. For each, choose **A person checks it**, **A file is attached; a person checks it** or **A reviewer approves the work**. To take one away, clear its **Keep requirement** box.
- **Work that must finish first**, up to 20. Do not choose work that was stopped, because it can never finish. See [Dependencies between work](dependencies.md).
- **Related workflow suggestion (optional)**. This is only a note on the draft. It does not start the workflow or connect it to the work.

Press **Save changes and review again**. Save before you go to another page of work to choose from, or you lose what you typed.

## Create the work

Read **Saved preview** once more. Under **Does this look right?**, tick the box and press **Create this work**. Changes you have not saved are not included. The new work opens.

It starts as **Waiting to start**. No assistant, workflow or AI model runs, and nothing is sent. Your success requirements are added to its details. Ensemus itself checks only that a file is attached and that a reviewer approved. A person checks the rest. See [Evidence and completing work](evidence-and-completion.md).

If you made someone else the owner, you are still on the work and can see it.

If you do not want it, press **Discard this draft**. Nothing is created.

## Find a draft again

**Your recent drafts** lists your latest 100, marked **Needs your review**, **Work created** or **Discarded**. You cannot change a draft after it became work or was discarded.

## What it cannot do

- It does not put the work in a project or give it a plan. To do that, use **New work** instead.
- It does not choose an assistant for you, and it does not write a better version of your text.
- It cannot share a draft or bring back a discarded one.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| Please check the details and try again. | A field is empty or too long, or a date is not real | Check the form. What you typed is still there |
| This preview changed after you read it. Read it again. | The draft, or something it relies on, changed. You also see this if you discard a draft whose chosen owner is no longer active | Reload and read it again. If the owner is no longer active, choose another and save first |
| Someone else changed this first. Check the latest version and try again. | You saved the draft in another tab | Reload it |
| We could not find that. It may have been removed, or it is not shared with you. | The chosen owner is no longer active, or you can no longer see work that must finish first | Choose another owner, or clear that work, then save |
