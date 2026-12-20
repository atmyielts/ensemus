---
title: Google Workspace
audience: user
area: connections
tickets: [CONNECT-04, CONNECT-07, CONNECT-09]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [packages/domain/src/workspace-suites.ts, apps/web/src/server/oauth-actions.ts, apps/web/src/app/o/[organizationId]/connections/page.tsx, apps/web/src/app/o/[organizationId]/settings/connections/page.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/app/o/[organizationId]/connections/suite-connect-form.tsx, apps/web/src/app/o/[organizationId]/settings/connections/capability-words.ts, packages/domain/src/ai-tools.ts, packages/application/src/suite-settings.ts]
tests: []
---

# Google Workspace

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can connect your company's Google files and groups. If your organization allows it, people can also connect their own Google account for assistants they start. A connection that succeeded is listed as **Active**.

## Connect company files and groups

An owner or admin opens **Administration**, then **Connected tools**, and under **Connect Google Workspace or Microsoft 365** uses the **Google Workspace** form. Name the connection and select **Read files**, **Read groups**, or both. Expand **Exactly what Google Workspace will ask you to allow** to review the requested scopes.

Choose Ensemus's configured app or your own app. To use your own app, enter its client details and register the redirect address shown in the form in that app. Continue to the provider's consent page. Ensemus does not ask for your provider password. Finish within ten minutes; an expired or denied attempt does not create a connection. The page shows **Finishing** while Ensemus finishes the connection, and **Connected** only after it succeeds.

Files remain limited to people who can open them at the provider. Directory groups are mirrored as teams, and are controlled by sync rather than manual membership edits. Revoking the connection ends its use; a provider membership change is reflected on the next successful sync.

## Connect your own account for assistant tools

Open **My connections** in the menu. The page is titled **Your connections**. The organization decides which capabilities people may connect. Select only the mail, calendar or document capabilities you need and finish the provider's consent. Available capabilities vary by provider and configuration; an unavailable capability cannot be granted by changing a form value.

Assistant reads use the initiating person's access. An external change requires review of its exact content and records a receipt or an explicit uncertain result. A draft an assistant saves in your own mailbox needs no review, and is not sent. If the result is uncertain, check the provider before trying again; an uncertain send is not safe to repeat automatically.

You can disconnect your own account on **Your connections**. An owner or admin can revoke company or member connections from **Connections**. A revoked or disconnected connection cannot be resumed; its owner must connect again.
