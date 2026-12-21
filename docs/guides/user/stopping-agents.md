---
title: Stopping agents
audience: user
area: agents
tickets: [SEC-06]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/settings/safety/page.tsx, apps/web/src/app/o/[organizationId]/settings/safety/actions.ts, apps/web/src/app/o/[organizationId]/settings/safety/safety-view.ts, apps/web/src/app/o/[organizationId]/assistants/[runId]/page.tsx, apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/page.tsx, apps/web/src/app/o/[organizationId]/work/[workUnitId]/run/run-view.ts, apps/web/src/app/o/[organizationId]/studio/runs/[runId]/page.tsx, apps/web/src/components/assistants/run-views.tsx, apps/web/src/components/assistants/present.ts, packages/application/src/ai/halt.ts, packages/application/src/ai/tool-approvals.ts, packages/application/src/product/assistants.ts, packages/application/src/ai/run-control.ts, packages/application/src/product/process-runs.ts, packages/workflows/src/agent-run.ts, packages/workflows/src/constants.ts, workers/workflow/src/kill-switch.ts, workers/workflow/src/halt-global.ts, packages/database/migrations/0101_ai_security.sql, packages/database/migrations/0511_standing_agent_stops.sql, packages/domain/src/policy.ts, apps/web/src/lib/messages.ts, tests/integration/ai-halt.test.ts, workers/workflow/src/kill-switch.test.ts, packages/application/src/ai/run-control.test.ts, tests/unit/assistants-wording.test.ts, tests/unit/web-agent-run-view.test.ts, tests/browser/specs/agent-run.spec.ts]
tests: [tests/integration/ai-halt.test.ts, workers/workflow/src/kill-switch.test.ts, packages/application/src/ai/run-control.test.ts, tests/unit/assistants-wording.test.ts, tests/unit/web-agent-run-view.test.ts, tests/browser/specs/agent-run.spec.ts]
---

# Stopping agents

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can stop one run, one published version of an assistant, or every assistant in your company. A stop prevents what comes next. It does not undo what was already done or call back what was already sent.

## Which stop to use

| You want to stop | Where | Who can |
|---|---|---|
| One run | The run's page in **Assistant work**, or **Assistant activity** on the work | The person who started it. Owners and admins can also do it from the work, if they can see it |
| A workflow's next steps | The workflow's run page | The person accountable for its work, or an owner or admin who can see it |
| One version of an assistant | **AI safety controls** | Owners and admins |
| Every assistant in the company | **AI safety controls** | Owners and admins |

## Stop one run

From **Assistant work**, choose **Review and stop** beside the run. Under **Stop it**, open **Stop this assistant**, tick the box and choose **Ask it to stop**. This list shows only runs you started.

From the work, open **Assistant activity** and choose **Stop this run**. It does not ask you to confirm. **Pause** is there too, if you want to carry on later.

The page first says the stop was asked for or recorded. The run has ended only when its status is **Stopped**. If it finished before the stop reached it, it stays finished.

A stopped run cannot be resumed. To try again, start a new run. See [Agents and runs](agents-and-runs.md).

## Stop a workflow

Open **Work**, then **Workflow runs**, and choose the run. Under **Stop further steps**, tick the box and choose **Request stop**. No new step starts, and an assistant the workflow started is asked to stop too. An action already sent to another system is not called back, so check anything in progress yourself. See [Bundled workflows and packs](workflows-and-packs.md).

## Stop an assistant, or all of them

Open **Administration**, then **AI safety controls**. The page is called **Safety**.

1. To stop everything, open **Stop every agent**. To stop one, open **Stop one agent version** and choose the **Agent version**.
2. Choose a reason under **Why**.
3. Tick the box to confirm, then choose **Stop every agent** or **Stop this version**.

The stop appears under **Stops in force** and stays until someone lifts it. The audit log records who set it and why.

Stopping one version leaves the assistant's other versions running.

While every agent is stopped:

- Runs in progress end as **Stopped**. A new run can still be asked for, but it ends the same way without doing anything.
- An action an assistant proposed is not sent, even if someone approved it.
- The checks an assistant needs before it is published do not run.
- AI work on your company's knowledge and new AI meeting summaries are refused.
- People's own work carries on.

## How fast it takes effect

A stop is checked before each model call and each action, and it also cuts off a model call in progress. This can take longer on a busy system. A run that is paused or waiting for approval can take about half a minute to notice.

If Ensemus cannot read whether a stop is in force, it treats the assistant as stopped. A model call that was cut off may still cost something at the provider.

## Lift a stop

Any owner or admin can lift a stop your company set. Under **Stops in force**, open **Lift this stop** and confirm. Runs the stop ended stay ended, so start new ones where you still need them.

Two kinds of stop are not yours to lift:

- **Set by whoever runs Ensemus for your company. Only they can lift it.** They can stop every assistant on the installation, or every assistant using one model provider.
- A stop with the reason **TENANT_STANDING** or **TENANT_OFFBOARDING**. The first means your account is read-only or suspended, the second that it is being closed. The page may offer **Lift this stop**, but lifting it fails. Sort out the account first.

## Other things that stop assistants

- Turning off a model stops the runs that use it at their next step. See [Model providers and routing](model-providers.md).
- Choosing **Stop this work** on a piece of work ends its run too. The work itself is stopped for good. See [Work Units](work-units.md).
- A run stops if the person who started it loses their access to the organization.

## What you may see

- **"This assistant has already finished, so it can no longer be paused or stopped."** There is nothing left to stop.
- **"Assistants were switched off here by someone responsible for them."** or **"Agents were stopped on this deployment."** A stop ended this run. An owner or admin can look at **AI safety controls**.
- **"Assistants are paused right now, so the checks stopped. Run them again once assistants are back on."** A stop was in force when you ran the checks.
- **Only owners and administrators can see and change emergency stops.** You can still stop a run you started.
