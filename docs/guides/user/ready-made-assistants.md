---
title: Ready-made assistants
audience: user
area: agents
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/assistants/page.tsx, apps/web/src/server/assistant-template-actions.ts, packages/application/src/assistant-templates.ts, packages/domain/src/assistant-templates.ts, packages/database/migrations/0903_assistant_installs.sql]
tests: []
---

# Ready-made assistants

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Owners and admins can install a ready-made assistant for a department: an accountant, HR onboarding, sales follow-up, support triage or procurement assistant. There is also a personal assistant, to give everyone as [their own](my-assistant.md). Each comes with its skills and a starter workflow of rules.

## Install one

1. On **Work**, follow **Automation** at the bottom of the page, then **Open ready-made assistants**.
2. Press **Install** on the one you want.
3. Follow **Review the draft**. In the Studio, check what it says, give it a budget, and publish it as you would any assistant.
4. Follow **turn its rules on** and turn on the rules you want.

Nothing runs until you publish the draft and turn the rules on.

## What every ready-made assistant does

- It reads work and files, and drafts. It never sends, pays or signs anything.
- It works with public and internal information only.
- Its skills are written into its instructions, so you read them when you review it.

## Remove one

Press **Remove**. The draft is put away and its starter rules are deleted. A version you already published goes on working until you stop it in the Studio.
