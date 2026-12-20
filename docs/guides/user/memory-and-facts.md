---
title: Memory and facts
audience: user
area: knowledge
tickets: [KNOW-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/knowledge/facts/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/facts/new/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/facts/[factId]/page.tsx, apps/web/src/components/knowledge-form.tsx, apps/web/src/components/studio/agent-form.tsx, apps/web/src/components/ui.tsx, apps/web/src/lib/decision-view.ts, apps/web/src/lib/messages.ts, apps/web/src/server/knowledge-actions.ts, packages/application/src/knowledge/facts.ts, packages/application/src/knowledge/compiler.ts, packages/application/src/decision-notices.ts, workers/workflow/src/knowledge-context.ts, packages/domain/src/knowledge.ts, packages/domain/src/policy.ts, tests/integration/knowledge-facts.test.ts, tests/integration/knowledge-compiler.test.ts, tests/browser/specs/knowledge.spec.ts]
tests: [tests/integration/knowledge-facts.test.ts, tests/integration/knowledge-compiler.test.ts, tests/browser/specs/knowledge.spec.ts]
---

# Memory and facts

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A fact is one short statement your company wants to rely on, such as a deadline or a contact. Each is backed by a passage from a document, and is trusted only after a second person has checked it. Facts are the company memory you can see and check in Ensemus.

## Propose a fact

Members, admins and owners can propose one.

1. Open **Knowledge**, then **Find a passage**, and search for the words.
2. Next to the passage, choose **Propose a fact from this passage**.
3. Write **The fact, in your own words**. Keep it to one statement.
4. Under **What it is about**, choose the document itself, a piece of work, a person or a team.
5. Choose the **Kind of fact**: **Summary**, **Deadline**, **Contact**, **Requirement** or **Status**.
6. Press **Propose fact**.

It then shows as **Needs review**. Read it once more before you press the button, because you cannot edit or withdraw it afterwards.

## Who can see a fact

Only people who can read both the document behind it and the thing it is about. It is as private as the more private of the two. If someone loses access to the document, they lose the fact as well.

## Check a fact

Only an owner or admin can check a fact, and never one they proposed themselves. Those who can read it are notified, and it also waits in **Approvals**.

1. Open the fact and read the **Supporting passages**.
2. Under **Review the claim**, choose a **Decision**: **Verify this claim** or **Reject this claim**.
3. Give a **Reason** and press **Save review**.

The fact then shows **Verified** or **Rejected**, with who checked it and when. The page does not show the reason again.

If your organization has only one owner or admin, that person's own facts stay at **Needs review** until someone else with the role can check them.

## What the statuses mean

| Status | Meaning |
|---|---|
| **Needs review** | Nobody has checked it. Do not rely on it |
| **Verified** | A second person agreed the passage supports it |
| **Rejected** | A second person turned it down. It stays in the list |
| **Needs another review** | One of the documents behind it was removed. Check whether the rest still supports it |

When a document gets a newer version, its facts say **A document has a newer version. Check the passage again.** The fact keeps its status, but assistants are no longer given it. Look at the new version before you rely on it. If the statement has changed, propose a new fact from the new version.

## How assistants use facts

An assistant can be given a **Verified** fact during a run. This happens only when every document behind it is chosen in the assistant's settings and has no newer version, its passages are also being used, and the person it works for can see the fact. Facts that are not verified are not given to it. See [Agent Studio](agent-studio.md).

## What it cannot do

- **Assistants do not add facts.** An assistant's settings have a **Company memory** choice called **Suggest facts for a person to check**. Nothing acts on it yet.
- **Assistants have no separate company memory** that builds up by itself from one run to the next.
- You cannot question a verified fact, undo a review or replace a fact from its page. If a verified fact is wrong, tell your owner or admin. Removing a document removes the facts that rest only on it. See [Removing access to a source](removing-access.md).

## When it refuses

| What you see | What it means |
|---|---|
| A fact needs a supporting passage from a source that is still available. | The document was removed, or you can no longer read it. Start from another passage |
| Someone other than the person who suggested this fact has to verify it, signed in as themselves. | You proposed this one. Ask another owner or admin |
| Please give a reason, so others know why. | Fill in **Reason** |
| Someone else changed this first. Check the latest version and try again. | Someone reviewed it before you. Reload the page |
