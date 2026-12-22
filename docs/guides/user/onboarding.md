---
title: Guided setup
audience: user
area: admin
tickets: [UX-21]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/get-started/page.tsx, apps/web/src/app/o/[organizationId]/get-started/examples/page.tsx, apps/web/src/app/o/[organizationId]/studio/simulations/[simulationId]/page.tsx, apps/web/src/app/o/[organizationId]/deployment/page.tsx, apps/web/src/lib/onboarding-copy.ts, apps/web/src/lib/messages.ts, apps/web/src/components/navigation-model.ts, apps/web/src/server/experience-actions.ts, packages/application/src/product/onboarding.ts, packages/application/src/product/onboarding-reader.ts, packages/application/src/product/simulations.ts, packages/domain/src/onboarding.ts, packages/domain/src/product-policy.ts, packages/packs/src/bundled/index.ts, workers/workflow/src/dispatcher.ts, packages/database/migrations/0413_experience_authority.sql, packages/database/migrations/0830_onboarding_data_choices.sql, packages/domain/src/onboarding.test.ts, tests/integration/onboarding.test.ts, tests/browser/specs/experience.spec.ts]
tests: [packages/domain/src/onboarding.test.ts, tests/integration/onboarding.test.ts, tests/browser/specs/experience.spec.ts]
---

# Guided setup

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

After you create an organization, a list of steps helps you get it ready: people, teams, sign-in protection, a first rehearsal and a first piece of work. Nothing is locked while you work through it. You can use Ensemus at any point.

Open **Administration**, then **Company setup**. The page is headed **Set up your company**. Only owners and admins can use it. Anyone else who opens its address sees **Setup is for owners and administrators**.

This is about your own organization. Bringing a new client on board is a different feature, under **Clients and projects**.

## How steps are marked

A step is marked from your real records. You do not tick it yourself, except the first one.

| You see | What it means |
|---|---|
| **To do** | Ensemus finds no record for it yet |
| **Recorded** | The record exists |
| **Skipped for now** | Someone chose to leave an optional step |
| **Not available here** | It cannot be done on this deployment yet |

Each step has a link to the page where you do it. Come back afterwards to see the new mark.

## The steps you need

1. **Data and model responsibilities.** Read the text at the top of the page, tick the box and press **Acknowledge responsibilities**.
2. **Invite your team.** A second active person, or an invitation that is still open, is enough. See [Inviting people](members-and-invitations.md).
3. **Set up your company structure.** One team, or one project you can see. See [People and teams](people-and-teams.md) and [Clients and projects](clients-and-projects.md).
4. **Protect your account.** This looks at your own account, so another admin can see a different mark here. See [Multi-factor sign-in](mfa.md).
5. **Try a practice run.** See below.
6. **Add your first piece of work.** One piece of work you can see is enough. The link opens the new work form. See [Work Units](work-units.md).

## The steps you can leave

- **Where company data must stay (optional).** An owner can require your home region. Where no home region has been confirmed, the step says **Not available here**, and the person who runs Ensemus for you can confirm one.
- **How long records are kept (optional).** Until you set a rule, records are kept. See [Retention](retention.md).
- **Add a trusted source (optional).**
- **Connect an AI model (optional).** Work does not need an AI model.

Press the button that starts with **Skip** to leave one for later. When you do the step after all, it changes to **Recorded**. A recorded source or model does not mean it works. Check its status on its own page.

## Run the first rehearsal

Press **Run the first rehearsal**. Ensemus walks through a ready-made workflow, a status update for a client, and shows which steps, approvals and emails there would be. It sends no email and uses no AI model.

It runs in the background. This page does not update by itself, so choose **Refresh the current status**. It then says **Passed the fixed scenario**, or **Needs attention** if it did not pass. **Read the rehearsal report** shows each step, and **Rehearse again** starts a new one.

A pass shows only that this one example goes through. It does not show that your own workflows, email or models work.

## Confirm that setup is done

When all six steps you need are recorded, **Finish setup** appears. Tick the box and press **Finish setup**. If acknowledging your responsibilities was the last step left, that already confirms it. So does skipping an optional step once all six are recorded.

This is a note that setup was confirmed once. It turns nothing on and starts nothing. If a record later goes away, the page says **Setup was finished earlier, and some steps need another look now.**

## See it with examples

At the bottom, **Add an example company to see how it looks** fills your organization with made-up clients and work. See [Example companies](example-companies.md).

## What it cannot do

- It does not open by itself after you create an organization, and it does not remind you.
- You cannot skip a step you need, or mark it by hand.
- You cannot take back an acknowledgement or a confirmation.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| You do not have permission to do that. An owner or admin can change what you may do. | You are no longer an owner or admin | Ask an owner |
| **Waiting for the worker**, for a long time | The background part of Ensemus has not picked up the rehearsal | Ask whoever runs your deployment, or see [Getting support](support.md) |
