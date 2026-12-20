---
title: Meetings and private notes
audience: user
area: work
tickets: [EXP-03]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/meetings/providers/page.tsx, packages/application/src/meeting-manual.ts, apps/web/src/app/o/[organizationId]/meetings/page.tsx, apps/web/src/app/o/[organizationId]/meetings/[meetingId]/page.tsx, apps/web/src/app/o/[organizationId]/meetings/actions.ts, packages/database/migrations/0752_meeting_consent_administration.sql, apps/web/src/app/o/[organizationId]/meetings/meeting-form.tsx, apps/web/src/app/o/[organizationId]/meetings/[meetingId]/connected-notes.tsx, packages/domain/src/product-policy.ts, packages/domain/src/meeting.ts]
tests: [tests/integration/meeting-proposals.test.ts, tests/integration/meeting-manual.test.ts, tests/stack/meeting-manual-api.test.ts, tests/browser/specs/meeting-manual.spec.ts, tests/browser/specs/meeting-processing.spec.ts]
---

# Meetings and private notes

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Open **Meetings** in the workspace to register a meeting and store plain-text notes. The manual workflow stores only the notes you enter. If your company has connected a meeting notes service, you can choose one of the notes you have access to there under **Notes source** when you create the meeting. Once everyone has agreed, and an owner or administrator has approved that connection, press **Import notes** on the meeting page.

## Turn meetings on

An owner or administrator opens **Meeting settings**, chooses **Allow new meetings**, and enters a notice reference. Your organization holds the notice itself; the reference identifies its document or version. Ensemus supplies no legal terms. If your organization's security settings ask for it, you first use **Confirm your identity** or your company sign-in.

Switching meetings off stops new meetings and notes. People can still withdraw consent. You cannot clear the notice reference while a meeting is open, because people need it to withdraw. If you change it, everyone who agreed before is asked again, and nothing new is stored or processed for an open meeting until everyone listed has agreed to the new notice.

## Manage provider approvals

Owners and administrators can open **Provider approvals** from **Meetings**. Choose an active model profile or meeting notes connection, the highest classification it may handle, a terms reference, and an expiry. A model approval also names its allowed purposes.

The list shows expiry and revocation. An approval records the administrator’s choice without sending notes or starting a run.

## Register the meeting and its participants

Open **New meeting**, enter its title and when it took place, choose a classification, and create it. The time is in your own time zone, which the form names, and you can choose another. If the clocks changed that day and the time happened twice, the form asks which one you mean. Confidential is the default. The organizer is listed automatically.

On the meeting page, the organizer opens **Add someone**. Choose a company member, or choose an outside participant and enter their name. That name is a label, not an invitation or address. Nothing contacts an outside participant.

Each listed member records their own answer. The organizer can attest to an outside participant’s answer, and that is displayed as an attestation. Nobody, including an administrator, can answer for another company member. The notice reference must still be current when the answer is recorded.

An unanswered participant can be removed before notes exist. A recorded answer stays with its participant as history, and the organizer stays listed. Once notes exist, the participant list is fixed.

## Store notes

Everyone listed must agree first. The organizer then opens **Add notes**, enters plain text and chooses **Store notes**. Another save creates a new version. The page shows the latest version. Empty notes and notes exceeding the byte limit are refused.

Only the organizer and listed participants can read the title, participants and notes. Owners and administrators outside the room see only meeting status and metadata; their role does not give them the content. A person outside the company cannot read it here.

## Request a summary or suggestions

With current notes and everyone's consent in place, the organizer opens **Meeting processing**, chooses a **Result and provider**, and selects **Queue request**. The form shows the notes version it will send. If a newer version is saved while the page is open, review it and submit a new request.

The list shows workspace-approved models eligible for the meeting's classification and selected result. Restricted meeting notes cannot be sent to a model. A request can still stop if consent, approval, or workspace policy changes before it runs.

The organizer and listed participants can see the recent requests and their progress. Use **Refresh status** while a request is queued or processing. When a result is ready, it appears below the request list.

## Review summaries and suggestions

When generated results are available, **Summaries** and **Suggested work and decisions** appear for the people listed in the meeting. Review the model-generated text before acting on it.

Choose **Record decision** to keep a decision with the meeting. Choose **Create work from suggestion** to review and edit the title, objective, owner, and due date before creating work. The Work Unit inherits the meeting’s classification. You can also dismiss a suggestion.

## Hand off a meeting

If the organizer's membership has been disabled, an owner or admin can open **Hand off meeting**
and choose an active member who was already listed in the meeting. Company sign-in policy applies.
The selected member can organize the meeting. The participant list, consent records and notes stay
with the meeting, and the handoff is recorded in the audit log.

## Withdraw

A participant opens **Withdraw consent**, reads the consequence, checks the confirmation, and chooses **Withdraw and remove notes**. For an outside participant, the organizer attests to the withdrawal.

Withdrawal closes the meeting and removes every version of its notes, with its summaries and suggestions, at once. Ensemus keeps the consent history and its own record of the removal, so restoring an older backup does not make the notes readable again. Work someone separately created stays. People and providers may already have read an earlier copy; withdrawal cannot recall it.

A refused save keeps the submitted fields on the form. If someone changed the meeting first, reload its current version before trying again.
