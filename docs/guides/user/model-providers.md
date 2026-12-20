---
title: Model providers and routing
audience: user
area: agents
tickets: [MODEL-01, MODEL-02, MODEL-03, MODEL-06]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/settings/models/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/[profileId]/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/profile-fields.tsx, apps/web/src/app/o/[organizationId]/settings/models/model-form.ts, apps/web/src/app/o/[organizationId]/settings/models/readiness.ts, apps/web/src/app/o/[organizationId]/settings/models/qualification-panel.tsx, apps/web/src/app/o/[organizationId]/settings/models/workload-form.ts, apps/web/src/app/o/[organizationId]/settings/models/workloads/page.tsx, packages/application/src/ai/model-profiles.ts, packages/intelligence/src/router/index.ts, packages/intelligence/src/gateway.ts, packages/intelligence/src/probe.ts, packages/application/src/knowledge/model-execution.ts, packages/policy/src/egress.ts, packages/domain/src/agent-draft.ts, packages/domain/src/policy.ts, packages/commercial/src/index.ts, apps/web/src/lib/messages.ts, apps/web/src/components/navigation-model.ts, tests/integration/ai-model-profiles.test.ts, tests/integration/ai-routing.test.ts, tests/integration/model-workload-settings.test.ts, tests/unit/ai-model-profile-pages.test.ts, packages/intelligence/src/router/router.test.ts, packages/intelligence/src/probe.test.ts, packages/policy/src/egress.test.ts, tests/browser/specs/models.spec.ts, tests/browser/specs/model-workloads.spec.ts]
tests: [tests/integration/ai-model-profiles.test.ts, tests/integration/ai-routing.test.ts, tests/integration/model-workload-settings.test.ts, tests/unit/ai-model-profile-pages.test.ts, packages/intelligence/src/router/router.test.ts, packages/intelligence/src/probe.test.ts, packages/policy/src/egress.test.ts, tests/browser/specs/models.spec.ts, tests/browser/specs/model-workloads.spec.ts]
---

# Model providers and routing

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Models** lists the AI models your company has added. An assistant can only use a model that is active there.

Open **Administration**, then **Models**. Only owners and admins can open it. Anyone else gets **Page not found**.

## Add a model

1. Under **Add a model**, choose **Who provides it**: OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock, **Another provider, on a public address**, or **A model on your own network**. You cannot change this later.
2. Fill in **Name people will see** and **Model name at the provider**. Leave **Address** empty for OpenAI, Anthropic and Google Gemini. The others need one.
3. Fill in the limits: **Longest input, in tokens** and **Longest answer, in tokens**.
4. Tick what the model can do, what it may be sent, and what it may be used for. Assistants need at least **Internal** and **Working things out**. An assistant that uses tools also needs **Tool calls**. None of these is ticked for you.
5. Choose **Add model**.

On the page that opens, save its **Key** and its prices under **What it costs**, then choose **Test this model**. The test asks for a recent code from your authenticator app. See [Multi-factor sign-in for privileged actions](mfa.md). For keys and addresses, see [Using your own models](your-own-models.md).

The test sends one short fixed prompt, with none of your company's information. It shows that the connection works, not how good the answers are. Your provider may charge for it.

| Status | What it means |
|---|---|
| **Not tested yet** | New, or its key, address or model name changed |
| **Being tested** | The test has not finished. The model cannot be used until it passes, even if it was active before |
| **Test failed** | It cannot be used. Check the key, address and model name, then test again |
| **Active** | It passed its test |
| **Turned off** | Someone turned it off. It comes back if it passes a new test |

If an active model is still missing something, its page lists it under **An assistant cannot use this model until these are sorted out:**.

## What each model may be sent

Besides the classes you tick, these rules apply:

| Information | Outside provider | A model on your own network |
|---|---|---|
| Public | Allowed | Allowed |
| Internal | Needs a **Region** | Allowed |
| Confidential | Needs a **Region**, the choice **Their terms are recorded**, and where they are recorded | Refused while it says **Nobody has reviewed their terms** |
| Restricted | Refused | Only when marked **We run this model ourselves** |

Ensemus relies on what you enter and does not check that it is true. See [Data classes and what leaves](data-classes-and-egress.md).

## How a model is chosen

You do not pick a model for each run. Before a run's first model call, Ensemus:

1. Checks that your account allows the call and that this month's budget has room.
2. Takes the active models that can do everything the assistant needs.
3. Puts them in order by name. If the assistant's **Model quality** is **Economy**, the lowest price comes first.
4. Uses the first one that has prices and is allowed to receive this information for this purpose.

**Balanced** and **High** do not change the order today.

A run stays with the model that gave its first answer. If that model is turned off or its settings change, the run stops and does not move to another.

You can tick other models under **If this model is unavailable, try these (off unless you choose one)**. Assistants made in [Automation Studio](agent-studio.md) do not use that list today. Only one published from a manifest can, if it allows this, and only before its first answer.

## Models for knowledge

Work on your company's documents needs more than the test above. On the model's page, **Qualify a capability** tests **Semantic indexing**, **Search ranking** or **Grounded answers**. The model cannot be used while this test runs, or if it fails.

Then open **Knowledge workload approvals** and fill in **Approve a bounded workload**. It sets what the model may do, for which information, within which limits and until when. **Revoke approval** ends one early.

Two kinds of approval are useful today:

- **Index documents** prepares documents for search by meaning. See [How documents are indexed](embeddings.md). **Find a passage** still matches words only.
- **Answer a question** lets people ask questions on the **Knowledge** page. Choose the **Organization** scope, and tick **Grounded answers** and a model tested for it. See [Knowledge and cited answers](knowledge-and-citations.md).

For answers, set **Highest permitted classification** to the most private questions and documents the model may receive. Each question can use up to the limits of the approval. If **Maximum input tokens per call** is small, long passages do not fit, and the question ends as **Failed** with **The budget for this has been used up.** When several models are approved, the person asking chooses one.

## Turn a model off

On the model's page, go to **Turn it off**, open **Turn off** and confirm. Runs that use it stop at their next step. To stop assistants themselves, see [Stopping agents](stopping-agents.md).

## When it refuses

- **"This AI model has no prices set, so its cost cannot be tracked. Add its prices in the AI model settings first."** Fill in **What it costs**.
- **"No spending limit is set yet, so assistants cannot start. An administrator can set one in the budget settings."** See [Usage and budgets](usage-and-budgets.md).
- **"Your plan does not include this."** This is about your account: there is no current plan, too little credit, or whoever runs Ensemus has not turned on model calls. See [Plans and AI credits](plans-and-credits.md).
- **"Please check the details and try again."** A field is missing or does not fit the provider, or the name is already in use.
