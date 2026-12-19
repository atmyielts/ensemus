---
title: Agent Studio
audience: user
area: agents
tickets: [AGENT-08, AGENT-09]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/studio/page.tsx, apps/web/src/app/o/[organizationId]/studio/reviews/[reviewId]/page.tsx, apps/web/src/server/studio-actions.ts, packages/application/src/product/agent-drafts.ts, packages/application/src/product/simulations.ts, packages/application/src/product/publish-reviews.ts, packages/application/src/ai/agents.ts, packages/application/src/ai/assistant-limits.ts, apps/web/src/app/o/[organizationId]/settings/agents/limits/page.tsx, packages/agent-runtime/src/assistant-checks.ts, tests/integration/studio-publishing.test.ts, tests/stack/studio-evaluation-api.test.ts, packages/domain/src/agent-draft.ts, packages/domain/src/product-policy.ts, apps/web/src/server/studio-pages.ts, apps/web/src/components/navigation-model.ts, packages/policy/src/agent-spec-lint.ts, apps/web/src/components/studio/tool-words.ts]
tests: []
---

# Agent Studio

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Automation Studio lets you prepare an assistant draft, rehearse its proposed permissions and request a review. A draft runs nothing and grants no access. Only owners and admins can use Automation Studio. An installed department pack can also supply a starting draft; see [Bundled workflows and packs](workflows-and-packs.md).

## Prepare and rehearse

Open **Automation Studio** and choose the assistant draft you want to work on. Describe its role, intended outcome, boundaries, responsible person, permitted sources and tools, and its limits. Missing settings remain work to do. Saving a draft does not publish it.

Rehearsals use generated facts to check the proposed behavior and permission gates. Read their failures and what would need approval. A passed rehearsal does not show that a real model produces a good result.

When the current revision has passed its required rehearsal, ask for a review. The review binds to that revision and its responsible person. If the assistant may propose emails or other changes outside Ensemus, ask another assistant for help, or work with confidential information, the person who asked cannot decide the review. Another owner or admin has to. An assistant that may ask another one for help can be published only once an owner allows it in the company limits; see [Agents delegating to agents](delegation.md). Changing the draft makes the older rehearsal or review stale.

## Skills it follows

When your organization has published skills, the draft lists them under **Skills it follows**. A skill adds reviewed instructions for how to do the work, after the assistant's own. It gives no ability or access. You can tick up to five.

Each says what information it may be used with. A run stops if it reads anything more sensitive, and it stops if a skill it uses is withdrawn or its signer is no longer trusted. Publishing refuses a skill that cannot be used. An assistant's own instructions count as internal, so a skill for public information only does not work with any assistant.

The draft, its rehearsals and its review list the skills it will have, with the version of each. A rehearsal does not read them, because no model takes part in one. The checks on a real model do: the assistant is told its skills just as it would be at work. Checks made without them, or with another version, do not count.

## Publish the approved revision

Open the approved review and read what it would publish. Publishing requires a recent authenticator or recovery code and permission to publish.

For an assistant, press **Run the checks** first. It does a few small pieces of made-up work on the model it would really use. Its tools do nothing, and the only words of your company's it uses are its own instructions and its skills, but you pay your model provider for the calls. The page follows the checks and then says what passed, what did not, what it cost and how long the model took. If something did not pass, it says what usually helps. A rehearsal is not a substitute, because no model takes part in one.

The result counts for this exact version for a week. Run the checks again if the draft, your company's policy or the model changes. Checks that a practice model answered never count. A company with its own evaluator can open **Use a report from your own evaluator instead** and paste its signed report.

Confirm **Publish approved snapshot**. The published version can never be changed. Pressing the button twice does not publish it twice. Publication makes the version available and starts no work by itself. Work already under way keeps its pinned version.

A workflow review needs its own rehearsal, review and security check, but no model checks.

## Company limits

An owner can set the most any assistant may be given. Open **Administration**, then **Company limits for assistants**. You can limit model replies, ability uses, tokens, working time and spending in one run, and how far work may be handed on. A field left empty means no company limit, and Ensemus still has limits of its own. Pressing **Set these limits** asks for a recent authenticator or recovery code. Each change is a new version, and the page shows who set it and when.

- New limits apply to every assistant published from then on.
- Raising a limit never gives more to an assistant already published, or to a run already going.
- Lowering how far work may be handed on applies at once. For any other limit, publish the assistant again to bring it under the new one.
- Checks made before the change no longer count, so run them again before you publish.
- An older version of an assistant, published under other limits, cannot be put back in use.

An admin, an assistant, a rule or an API key cannot change these limits.
