---
title: Using your own models
audience: user
area: agents
tickets: [COMM-02, SEC-11]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/settings/models/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/[profileId]/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/profile-fields.tsx, apps/web/src/app/o/[organizationId]/settings/models/model-form.ts, apps/web/src/app/o/[organizationId]/settings/models/readiness.ts, apps/web/src/app/o/[organizationId]/settings/models/actions.ts, packages/application/src/ai/model-profiles.ts, packages/policy/src/endpoint.ts, packages/policy/src/egress.ts, packages/domain/src/ai-providers.ts, packages/config/src/index.ts, packages/config/src/model-routes.ts, packages/commercial/src/index.ts, packages/saas/src/entitlements.ts, packages/application/src/ai/usage.ts, apps/web/src/lib/messages.ts, tests/integration/ai-model-profiles.test.ts, tests/integration/ai-credentials.test.ts, tests/unit/ai-model-profile-pages.test.ts, tests/unit/model-settings-agree.test.ts, packages/policy/src/endpoint.test.ts, tests/browser/specs/models.spec.ts]
tests: [tests/integration/ai-model-profiles.test.ts, tests/integration/ai-credentials.test.ts, tests/unit/ai-model-profile-pages.test.ts, tests/unit/model-settings-agree.test.ts, packages/policy/src/endpoint.test.ts, tests/browser/specs/models.spec.ts]
---

# Using your own models

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can connect Ensemus to a model your company already pays for, or to one it runs on its own network. Owners and admins do this in **Administration**, then **Models**. For the steps from adding a model to testing it, see [Model providers and routing](model-providers.md).

## Two ways to bring a model

| | Your account with a provider | A model on your own network |
|---|---|---|
| **What you choose** | OpenAI, Anthropic, Google Gemini, Azure OpenAI, Amazon Bedrock, or **Another provider, on a public address** | **A model on your own network** |
| **Key** | Always needed | Only if your model asks for one |
| **Where your text goes** | To that provider | To the address you gave |
| **Restricted information** | Refused | Possible, if you mark it **We run this model ourselves** and tick **Restricted** |

**Another provider** and **A model on your own network** have to speak the same request format as OpenAI. The connection test shows whether yours does.

## What has to be turned on first

Some settings belong to the person who runs Ensemus, and you cannot change them on the page:

- **Saving keys for outside providers.** This is off until they turn it on. Until then the page says **You cannot save a key for this model yet** and shows no key field. Without a key, the model cannot be tested or used.
- **Your private address.** A model on your own network can be added only at an address they have allowed.
- **The way out.** Ensemus has to be able to reach the provider. When the page knows there is no way out, it says so.

## Save a key

1. Open the model from **Approved models**.
2. Under **Key**, paste the key and choose **Save key**.
3. Choose **Test this model**. You need a recent code from your authenticator app.

The key is encrypted when you save it. The page never shows it again, only that a key is on file. Ensemus uses it only to call this model at this address. Use a key made for Ensemus, so you can cancel it at the provider without breaking anything else.

To replace a key, save a new one. The model cannot be used again until it passes a new test.

## What happens when you change something

| You change | What happens |
|---|---|
| The address | The saved key is removed. Add it again and test again |
| The key or the model name | The model goes back to **Not tested yet** |
| What it can do, its region, its limits, or what it may be sent or used for | It stays active, but runs already using it stop. Its knowledge tests no longer count |
| The prices | New calls use the new prices |
| Only the name people see | Nothing else changes |

## Who pays

Your provider bills your company directly for its models, at your own rates. Ensemus does not see that bill.

Enter the prices under **What it costs**, in **Dollars per million input tokens** and **Dollars per million output tokens**. Ensemus uses them to estimate spending and to apply your budget. Without prices, assistants cannot use the model. If your provider changes its prices, update them here yourself.

**Your own model does not replace a plan.** Unless your company runs Ensemus itself, assistants need a current plan. Without one they cannot use an AI model, even your own. On a plan with credits, some free credit is also set aside before each call, even with your own key. See [Plans and AI credits](plans-and-credits.md) and [Usage and budgets](usage-and-budgets.md).

## What this does not do

- Using your own model does not keep your data from Ensemus in the hosted service. Your work, files and messages are still stored there, and Ensemus still prepares what is sent.
- Your own key does not keep your text from the provider. The provider receives what the model is sent and handles it under your agreement with them.
- Ensemus does not host, update or watch over a model on your own network.

## When it refuses

- **"That address cannot be used for a model here. Use an address that whoever runs Ensemus for you has allowed."** For a named provider, use its own address. For another provider, the address has to be public and start with https. For your own network, ask for the address to be allowed. Never put a key in the address.
- **"Your own keys for hosted AI models cannot be used here yet. Whoever runs Ensemus for you can turn this on."** Ask them. Nothing was saved.
