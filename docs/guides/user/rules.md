---
title: Rules
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/page.tsx, apps/web/src/app/o/[organizationId]/automation/rules/page.tsx, apps/web/src/app/o/[organizationId]/automation/rules/[ruleId]/page.tsx, apps/web/src/components/automation/rule-form.tsx, apps/web/src/components/automation/rule-drafter.tsx, apps/web/src/server/automation-rule-actions.ts, apps/web/src/server/rule-hook-ingress.ts, packages/application/src/automation-rules.ts, packages/application/src/automation-rule-pass.ts, packages/domain/src/automation-rules.ts, packages/database/migrations/0901_automation_rules.sql]
tests: []
---

# Rules

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A rule acts on work by itself. Owners and admins make rules. A rule acts as the person who saved it, with what they may do at the time.

## Make a rule

1. On **Work**, follow **Automation** at the bottom of the page, then **Open rules**.
2. In **New rule**, enter a name. Under **When this happens**, choose what sets it off.
3. Under **Do this**, choose up to five steps.
4. Under **Ask me first**, choose **Yes, ask me first** to save the rule paused, or **No, start it now**.
5. Press **Save rule**. If it is paused, read it in **Your company's rules** and press **Turn on**.

**Ask me first** is about starting the rule. Once it is on, it acts without asking each time. To hear about each time, add a step that alerts you.

You can also open **Or write it as a sentence**, write one in English, press **Draft the rule**, check it and press **Save rule**. A rule saved this way starts at once. Sentences it reads:

- If overdue 2 days, reassign to Aziz and alert

- When due in 3 days, alert the owner
- When status changes to blocked, alert me
- When an email arrives, create work and notify me
- When a webhook arrives, create work

Names must match one member exactly, or by first name when only one person has it.

## What rules can do

- Give the work to someone, alert someone, add a comment, or move the due date later.
- Email and webhook rules make one piece of work, and can alert.
- A rule acts once for each time something happens. Moving a due date arms an overdue rule again.
- Rules look at public and internal work only, and only at work the rule's person can see.
- A change made by a rule does not set off other rules.

## A rule's web address

A webhook rule shows its address once, when you save it. Keep it secret. Send it a POST with a JSON body. A `title` and a `from` fill the new work's title.

## Change a rule

A saved rule stays as it was. To change it, put a changed copy in its place.

1. On the rules page, press **Copy and change** on the rule. The form is filled in from the old one.
2. Change what you need, and press **Save and end the old one**.

The new rule starts and the old one is removed in the same step. From then on it acts as you, and it is on even if the old one was paused. A web address stays the same while a web address sets the rule off. It keeps the list of what the old one did, so it does not act again on work for the same due date or event. If you change what sets it off, it starts afresh.

## Pause or remove a rule

On the rules page, press **Pause** or **Remove**. A rule whose person leaves is paused, and says so.
