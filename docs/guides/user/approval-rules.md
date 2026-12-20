---
title: Approval rules
audience: user
area: work
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/approvals/page.tsx, apps/web/src/server/approval-policy-actions.ts, packages/application/src/approval-policies.ts, packages/application/src/approvals.ts, packages/database/migrations/0908_approval_policies.sql]
tests: []
---

# Approval rules

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Every step still needs its own approver. Your company can also ask a second person to agree to some steps, and an approver can approve steps like one they just approved, for a day.

## Ask a second person (owners and admins)

1. On **Work**, follow **Automation** at the bottom of the page, then **Open approval rules**.
2. In **Steps that need a second person**, tick **Everything sent or changed outside Ensemus**, or name steps.
3. Press **Save**.

The approver can then approve only after someone else has agreed to that exact step.

## Agree as the second person

In **Steps waiting for a second person**, read the step and press **Agree to exactly this**. If the step changes afterwards, your agreement no longer counts.

## Approve similar steps for a day

Under **Approve similar steps for a day**, press **Approve similar for a day** next to a step you approved. Up to 20 more steps of the same kind, through the same connection, on public or internal work, are approved for the next day. Press **End now** to stop it.

## Approving with changes

To change what an email says before it goes, edit it on the work. That makes a new version, which needs approving again.
