---
title: Agents delegating to agents
audience: user
area: agents
tickets: [AGENT-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [packages/application/src/ai/assistant-limits.ts, apps/web/src/app/o/[organizationId]/settings/agents/limits/page.tsx, packages/application/src/ai/delegation.ts, packages/agent-runtime/src/delegation.ts, packages/policy/src/agent-spec-lint.ts, packages/database/migrations/0548_delegation_birth_readiness_deleg.sql]
tests: []
---

# Agents delegating to agents

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

An assistant can be set up to ask another published assistant for help with part of its work. **Handing work on is off in every installation of Ensemus today.** You can allow it for your company and publish such an assistant, but if it tries to hand work on, it is refused and its run stops.

It stays off until whoever runs your installation has had it reviewed and turned on. No page in the product does that. It has also not been tested with a real AI model.

## Allow it for your company

Only an owner can do this. Open **Administration**, then **Company limits for assistants**, and choose a level under **Handing work to another assistant**.

| Level | What it allows |
|---|---|
| **Not allowed** | No assistant that may ask another one can be published. This is where every company starts |
| **1 level** | An assistant may ask another one, which may not ask a third |
| **2 levels** to **5 levels** | Each further level lets a helper ask one more. Five is the most Ensemus allows |

After that, an assistant with **Can ask another assistant for help** ticked can be published, if another owner or admin approves its review. An assistant made in Automation Studio may hand work on by 1 level at most.

## What the limits hold once it is on

- The helper gets only abilities that the assistant asking for help has itself, and a share of what it may still spend.
- It works with the access of the person who started the first run.
- An assistant asks one helper at a time, and waits for it.
- Choosing a higher level never gives more to an assistant already published, or to a run already going. Choosing a lower one applies at once, and choosing a higher one again does not give it back to that run.

An assistant is not told which other assistants there are.
