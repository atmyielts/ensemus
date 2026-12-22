---
title: An assistant's track record
audience: user
area: agents
tickets: [UX-19]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/assistants/value/[definitionId]/page.tsx, packages/application/src/ai/track-record.ts, apps/web/src/app/o/[organizationId]/assistants/page.tsx, packages/domain/src/ai-tools.ts, apps/web/src/components/studio/tool-words.ts]
tests: [packages/application/src/ai/track-record.test.ts, tests/integration/assistant-track-record.test.ts]
---

# An assistant's track record

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

If you publish assistants, you can see how far each one has earned your trust, from what its runs actually did.

## Open it

1. In the menu, open **Assistants**, then **What assistants did this month**.
2. Select an assistant's name.

## What it shows

For each published version, over the last 90 days, on work you can see:

- how many runs it had, and how they ended
- how many of its requests people turned down, and how many runs a person stopped
- what it cost, as recorded
- a stage, with the reasons for it

A new version starts its own record, because it can behave differently from the one before.

## The stages

- **New**: fewer than 10 runs have ended. There is not enough to go on yet.
- **Building a record**: it is mostly doing well, but not yet long or well enough to be steady.
- **Steady**: at least 25 runs have ended, at least 80% finished with an answer that passed its checks, and nobody said no.
- **Needs attention**: at least 10 runs have ended, and someone turned down one of its requests or stopped one of its runs. Look at those runs first.

## What it does not do

The stage is advice. It never changes what the assistant may do: whatever needs someone's approval still needs it, whatever its record. Giving it more work or more people is your decision.
