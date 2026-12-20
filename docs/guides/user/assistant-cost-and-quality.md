---
title: Assistant cost and quality
audience: user
area: agents
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/scorecards/page.tsx, packages/application/src/assistant-scorecards.ts, packages/domain/src/assistant-scorecard.ts]
tests: []
---

# Assistant cost and quality

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Owners and admins can see, for each assistant, what it spent and how well it did.

## Open the scorecards

On **Work**, follow **Automation** at the bottom of the page, then **Open assistant cost and quality**. Choose the last 7, 30 or 90 days.

## What each scorecard shows

- **Runs**, and how many finished well, did not, or were stopped.
- **Success rate**: runs that finished well, out of those that finished.
- **Spent**: what the usage ledger recorded, and the cost of each run that finished well.
- **Steps people refused**: of the steps people were asked to approve, how many they refused.

Where there is nothing to count yet, it says "not yet".
