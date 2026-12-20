---
title: Single sign-on
audience: user
area: admin
tickets: [ID-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/security/page.tsx, apps/web/src/app/o/[organizationId]/security/sso/page.tsx, apps/web/src/app/sign-in/sso/page.tsx, apps/web/src/app/sso/complete/page.tsx, apps/web/src/components/security-sso/token-form.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/server/sso-actions.ts, apps/web/src/server/security-actions.ts, apps/web/src/server/scim.ts, apps/web/src/server/tenant.ts, apps/web/src/lib/scim.ts, packages/application/src/product/sso.ts, packages/auth/src/sso.ts, packages/auth/src/saml-browser-flow.ts, packages/auth/src/saml-self-link.ts, packages/auth/src/idp-challenge.ts, packages/domain/src/product-policy.ts, packages/database/src/sso-operator.ts, workers/workflow/src/identity-operator.ts, tests/integration/sso.test.ts, tests/integration/saml-self-link.test.ts, tests/stack/sso.test.ts, tests/unit/web-scim.test.ts, tests/browser/specs/sso.spec.ts, tests/browser/specs/saml-self-link.spec.ts]
tests: [tests/integration/sso.test.ts, tests/integration/saml-self-link.test.ts, tests/stack/sso.test.ts, tests/unit/web-scim.test.ts, tests/browser/specs/sso.spec.ts, tests/browser/specs/saml-self-link.spec.ts]
---

# Single sign-on

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

With single sign-on, people sign in through your company's own sign-in service. Ensemus calls this **Company sign-in**. It works with services that use SAML.

You cannot turn it on alone. Whoever runs Ensemus for you has to check your email domain and sign-in service first.

## Who can do what

| | Admin | Owner |
|---|---|---|
| Add a connection, turn it on or off, and change it | Yes | Yes |
| Create and revoke a provisioning token | Yes | Yes |
| Make company sign-in required | No | Yes |

These changes ask for a recent code from your authenticator app. See [Multi-factor sign-in for privileged actions](mfa.md).

## Connect your sign-in service

1. Open **Administration**, then **Security and sign-in**, then **Manage company sign-in**.
2. Under **Add an identity provider**, fill in **Connection name** and **Company email domain**.
3. Paste the SAML metadata file from your sign-in service into **Identity provider metadata (XML)**.
4. Press **Save connection for review**. The connection shows **Waiting for a domain check**.
5. Open **Provider setup details**, and copy its values into your sign-in service.
6. Ask whoever runs Ensemus to check the domain. Give them the **Connection reference** and the **Configuration fingerprint, for the domain check**.
7. When it shows **Ready to activate**, choose **Active** under **Connection status** and press **Save connection**.

**Let people in this verified domain join as members** decides what happens to someone new. When it is ticked, they become a member the first time they sign in. When it is not, they see **Ask to join your company** and need an [invitation](members-and-invitations.md). Someone who was removed cannot rejoin by signing in.

**Replace provider metadata** turns the connection off, so nobody can sign in through it. If the settings changed, they have to be checked again before you can turn it back on.

## Sign in through your company

1. On the sign-in page, choose **Sign in through your company**.
2. Enter your **Work email**, and press **Continue with company sign-in**.
3. Sign in on your company's own page. It brings you back.

If you set up an authenticator app in Ensemus, it asks for that code too.

### If you already have an Ensemus password

Connect it to company sign-in once:

1. Sign in with your password, then open the **Sign in through your company** page again.
2. Under **Connect company sign-in to this account**, enter your password and tick the box.
3. Press **Connect company sign-in**, then sign in on your company's page with the same email address.

## Make it required

Under **Who must use company sign-in**, an owner chooses **Required for members and administrators** and presses **Save sign-in requirement**.

From their next click, members and admins who did not sign in through your company are sent to the company sign-in page. Anyone with a password has to connect their account first, so tell people beforehand.

Owners are left out, so that a broken sign-in service cannot lock everyone out. If no connection is **Active**, the requirement does not apply.

## Remove access from your sign-in service

Through provisioning (SCIM), your sign-in service can list the people linked to this connection, and switch their access off or back on.

1. With the connection **Active**, press **Create provisioning token**. Copy the token now, because it is shown only once.
2. Paste it, and the **Provisioning base address**, into your sign-in service.

Someone who is switched off loses access on their next click, as if an admin had disabled them. The invitations they made stop working. Your service can do this to an owner too, but not to the only active one. It can switch back on only someone it switched off, not someone an owner or admin disabled in Ensemus. Someone switched back on signs in again, and what could act for them stays off: their API keys are revoked, their assistants’ unfinished runs stop, and their rules, shared inboxes and repeating work are paused.

To stop provisioning, press **Revoke token** or turn the connection off.

**What provisioning cannot do:**

- It cannot create people, change their names or roles, or manage groups. A service that tries gets an error.
- It does not know people who have never signed in through this connection. Disable them on [People and teams](people-and-teams.md).

## What it cannot do

- You cannot start from your sign-in service's own list of apps.
- A person can be tied to one connection only, and no button moves them to another.
- No button deletes a connection. Set it to **Disabled**.

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| Company sign-in could not be completed. Check your work email, or ask your company administrator for help. | The domain is not connected, the connection is off, or your existing account is not connected | Check the address, connect your account as above, or ask your admin |
| Company sign-in needs attention | Your access was switched off, or the connection changed | Ask your admin |
| This metadata could not be used. | The file is incomplete or too large, its certificate is out of date, or an address in it is not secure | Download a fresh file from your sign-in service |
| Before this can be turned on, whoever set up Ensemus for your company needs to check your domain and sign-in service. | The check has not been done, or the settings changed since | Ask whoever runs Ensemus |
