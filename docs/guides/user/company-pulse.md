---
title: Company Pulse
audience: user
area: knowledge
tickets: [WORK-09]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/pulse/page.tsx, apps/web/src/app/o/[organizationId]/pulse/signals/[signalKey]/page.tsx, apps/web/src/app/o/[organizationId]/page.tsx, apps/web/src/components/pulse/view.tsx, apps/web/src/components/home/news.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/server/pulse-actions.ts, apps/web/src/lib/reason-words.ts, apps/web/src/lib/messages.ts, packages/application/src/product/pulse.ts, packages/application/src/product/pulse-metadata.ts, packages/domain/src/pulse.ts, packages/domain/src/suite-tools.ts, packages/application/src/external-actions.ts, packages/application/src/product/pulse.test.ts, tests/integration/pulse.test.ts, tests/unit/pulse-contract.test.ts, tests/browser/specs/pulse.spec.ts]
tests: [tests/integration/pulse.test.ts, tests/browser/specs/pulse.spec.ts]
---

# Company Pulse

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Company Pulse is one page that points out work that is late, stuck or about to run out of time. Each thing it points out is called a signal. A signal is a fact from your records, with a link to the record it came from.

Open **Home** in the menu, then **Company Pulse**. Everyone in the organization can open it. It covers only work you can see, so two people can see different signals. **Home** also shows up to three signals under **Across the company**. See [Your Home page](home.md).

## What you will see

Four numbers come first: **Open work**, **Overdue**, **Approvals waiting** and **Need attention**. **Approvals waiting** includes approvals that other people have to decide.

Below them, signals are in two groups.

| Group | What it says | When it appears |
|---|---|---|
| **Needs attention** | **The due date has passed** | The whole due day is over, in UTC |
| **Needs attention** | **Waiting for other work that is not finished** | It depends on work you can also see, and that work is not done |
| **Needs attention** | **The person accountable for it is no longer active** | The owner's access was turned off |
| **Needs attention** | **Nobody knows yet whether an email was sent** | The result of a send is unknown. It stays here even after the work is done |
| **Needs attention** | **An email could not be sent** | The send failed |
| **Needs attention** | **An automation stopped before it finished** | A workflow run failed |
| **Needs attention** | **An assistant stopped before it finished** | A run failed, reached a limit, or was stopped by a rule. A run that a person stopped is left out |
| **Coming up** | **Due within two days** | The due date is close |
| **Coming up** | **An approval runs out soon** | Less than a day is left to decide it |

The two lines about an email also appear for other changes outside Ensemus, such as a calendar event.

When there is nothing to show, the page says **Nothing needs a look right now**. It only knows what is recorded in Ensemus, so this does not mean that everything is fine.

## Follow a signal

Select the title to open the work. The link beside it opens the record the signal is about, such as **Open the approval** or **Open the email and its receipts**. **Also from** lists any other record behind it.

For an automation, the link is **Open what was recorded**. It says why the signal is pointed out and when it was seen.

A signal goes away when the fact changes. For example, finish the work or move its due date. A failed email or run keeps showing while its work is open, even if a later try succeeded. Dismiss it once you have dealt with it.

## Snooze or dismiss

Open **Snooze or dismiss** on a signal. This changes only your own view. Everyone else still sees it, and the work does not change.

- **Snooze for me** moves it to **Snoozed for you** for **1 day**, **7 days** or **30 days**. Then it comes back, if it is still true.
- **Dismiss for me** hides it with no end date. If you dismiss a late piece of work, you are not shown it as late again, even after its due date moves and passes again.

To undo either, press **Restore for me**. To find what you dismissed, choose **Review dismissed signals** at the bottom first.

## What it cannot do

- It does not score or compare people, and it does not guess why something happened.
- It sends no message or reminder. For those, see [Notifications](notifications.md) and [Alerts](alerts.md).
- It does not update while it is open. Reload the page to check again.
- It reads at most 200 pieces of work at a time, with the earliest due dates first, and a limited number of approvals, emails and runs. The numbers at the top count only what was read.

## When something is missing or refused

| You see | What it means | What to do |
|---|---|---|
| **Pulse could not check all of the**, followed by a list | There was too much to read, or that part was not available. Some signals may be missing | Choose **Open Work to check individual records** |
| We could not find that. It may have been removed, or it is not shared with you. | The signal is no longer true, or you can no longer see the work | Reload Company Pulse |
| **Page not found** | The same, when you open a signal's own page | Go back to Company Pulse |
