---
title: Agents and runs
audience: user
area: agents
tickets: [AGENT-01, AGENT-02, AGENT-06, AI-13, AGENT-15, AGENT-16]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/settings/agents/page.tsx, apps/web/src/app/o/[organizationId]/settings/agents/publish-form.tsx, apps/web/src/app/o/[organizationId]/settings/agents/actions.ts, apps/web/src/app/api/v1/organizations/[organizationId]/agent-versions/route.ts, apps/web/src/app/api/v1/organizations/[organizationId]/agent-versions/[agentVersionId]/route.ts, packages/application/src/ai/agents.ts, packages/policy/src/agent-spec-lint.ts, packages/contracts/src/ai.ts, packages/domain/src/policy.ts, apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/page.tsx, packages/domain/src/agent-draft.ts, apps/web/src/lib/messages.ts, apps/web/src/components/studio/assistant-checks.tsx, apps/web/src/components/navigation-model.ts, packages/domain/src/product-policy.ts, packages/application/src/ai/evaluation-attestation.ts]
tests: []
---

# Agents and runs

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can publish a fixed version of an agent and start a run on a Work Unit. A run uses the initiating person's access and the limits of its published version.

## Start and follow a run

Open a Work Unit's **Assistant activity** page (`/work/{workUnitId}/run` under your organization). Choose an available published assistant and **Start a run**. Only owners and admins can start one. If no version is available, an owner or admin has to publish one first. An AI model also has to be turned on, and a spending limit set for this month.

The timeline shows the run's state, steps, usage and any reason it stopped. **Pause**, **Resume** and **Stop this run** appear when your access and the run's state allow them. A pause does not undo finished work. Starting again creates a new run; it does not silently repeat an uncertain external action.

The assistant reads with the access of the person who started it, within size limits, and it is told to treat what it reads as information, not as instructions. Permission to start a run does not grant it access to other people's private material. A run that cannot fit safe context or satisfy its budget stops with an explanation.

Publishing needs passing checks for that exact version under the policy in force now. Passing says something about that version, not about every future answer. Changing the definition needs a new version and new checks.

## What a published version is

A version is one agent definition, fixed for good. It cannot be edited or deleted. To change an agent, you publish a new version, and new runs will use that one. **Assistant versions** marks it **Used for new runs**. Each version shows when it was published. Its **Technical details** show the policy version and its SHA-256, which identifies its exact content.

In the menu, open **Assistants**, then **Assistant versions**. The page is at `/settings/agents` under your organization's address.

## Who can use it

Owners and admins can see the list and publish. Anyone else sees **Owners and administrators manage assistant versions here. Ask one of them if you need a change.**

## Publish a version

Most assistants are published in [Automation Studio](agent-studio.md). For one written as a manifest, **Publish from a manifest (advanced)** takes two things, each pasted as JSON. If you are asked to confirm it is you, do that and paste both again:

- **Agent manifest:** the agent's definition.
- **Evaluation report:** the passing report for exactly that manifest. It has to name the manifest's SHA-256 and the policy version the page shows you. Changing the manifest needs a new report. If the manifest names skills, the report also has to list them under `skills`, in the same order, each with its `version_id` and `digest`.

Ensemus does not make this report for a pasted manifest. It has to be signed by an evaluator your installation trusts. For an assistant built in Automation Studio, Ensemus runs the checks itself. Choose **Publish this version**. When it works, you see **Version 1 is published, and new runs will use it. Runs already going keep the version they started on.**, with your version's number.

### What the manifest holds

| Part | What it says |
|---|---|
| `api_version` | Always `ensemus.ai/v1` |
| `id` | A short name in lowercase letters, digits and dashes. The same `id` means a new version of the same agent |
| `version` | A whole number, higher than this agent's newest version |
| `objective`, `instructions` | What the agent is for, and what it is told. Put no secret here |
| `model` | The capabilities it needs, a quality tier, and whether it may use a fallback model |
| `context` | What it may read. `memory_write_policy` is `none` or `propose_only` |
| `tools` | The tools it may use (`allow`), and may not (`deny`). See [What agents may do, and approvals](agent-tools-and-approvals.md) |
| `execution` | Its limits: model turns, tool calls, tokens, cost in US dollars, active seconds, and how deep it may delegate |
| `output` | The shape its output has to take, and which checks it must pass |
| `evaluation` | The evaluation suite, and the pass rate it needs |

## When it refuses

A refused publish creates nothing, and the form keeps what you typed so you can fix it. A refused manifest or report is recorded, with its code and none of its content.

**"This agent definition is not valid."** usually comes with the reason:

| What you see | What to do |
|---|---|
| **It allows a tool that does not exist.** | Remove it from `allow` |
| **It allows a tool no agent may have, such as one that reads secrets or changes a model, budget, policy or grant.** | Remove it. No setting allows these |
| **It both allows and denies the same tool.** | Keep it in one list |
| **A limit is higher than this organization allows. Without a policy that says otherwise, an agent cannot delegate.** | Lower the limit, or ask an owner to change the [company limits](agent-studio.md). With none set, `max_delegation_depth` has to be 0 |
| **Its skills must be up to five published skill version IDs, each named once.** | Fix `skills`: at most five version IDs, no repeats |
| **Check these fields:** and a list | Those fields are missing or the wrong kind. Extra fields are refused too |
| No reason at all | Most often the manifest is not valid JSON, or has an extra field at its top level. Check both |

The other answers:

- **"This assistant has to pass its checks before it can be published. Run the checks on its review page, then publish again."** The report did not pass, is below the manifest's pass rate, or names another manifest, suite or policy version. A report does not carry over, so if the policy changed, you need a new one. A missing or unsigned report says **"That result could not be confirmed as genuine, so nothing was published. Run the checks again on the review page."**
- **"Someone else changed this first. Check the latest version and try again."** Your `version` is not higher than the newest, or someone published at the same moment. Use a higher number.
- **"Your organization’s rules do not allow this. Ask an administrator if you think they should."** Your organization's agent policy could not be read, so nothing can be published against it. Ask whoever manages that policy.
- **"You do not have permission to do that. An owner or admin can change what you may do."** You are not an owner or admin. An agent cannot publish, whoever started it.

Another organization's agents never appear here, and asking for one by ID answers **Not found**, the same as an ID that does not exist.

## From the public API

`GET` and `POST /api/v1/organizations/<id>/agent-versions` list and publish, and `GET` on `/agent-versions/<version id>` reads one. A refused manifest answers with the rule codes and field names, and repeats nothing you sent.
