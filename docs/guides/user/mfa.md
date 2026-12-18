---
title: Multi-factor sign-in for privileged actions
audience: user
area: admin
tickets: [ID-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/security/page.tsx, apps/web/src/app/o/[organizationId]/security/two-factor/page.tsx, apps/web/src/app/o/[organizationId]/security/confirm/page.tsx, apps/web/src/app/o/[organizationId]/account/confirm/page.tsx, apps/web/src/app/o/[organizationId]/account/two-factor/page.tsx, apps/web/src/app/o/[organizationId]/layout.tsx, apps/web/src/app/sign-in/two-factor/page.tsx, apps/web/src/components/security/code-fields.tsx, apps/web/src/components/security/enrollment-form.tsx, apps/web/src/components/security/identity-confirmation-form.tsx, apps/web/src/components/account-action-notice.tsx, apps/web/src/server/security-actions.ts, packages/auth/src/mfa.ts, packages/auth/src/mfa-primary.ts, packages/auth/src/mfa-admission.ts, packages/domain/src/product-policy.ts, packages/application/src/product/security-policy.ts, packages/application/src/product/privileged.ts, packages/database/migrations/0410_interactive_sso_authority.sql, packages/database/src/sso-operator.ts, packages/auth/src/mfa.test.ts, packages/domain/src/product-policy.test.ts, tests/integration/mfa.test.ts, tests/integration/interactive-privileges.test.ts, tests/stack/mfa.test.ts, tests/browser/specs/mfa.spec.ts, tests/browser/specs/account-mfa.spec.ts]
tests: [packages/auth/src/mfa.test.ts, packages/domain/src/product-policy.test.ts, tests/integration/mfa.test.ts, tests/integration/interactive-privileges.test.ts, tests/stack/mfa.test.ts, tests/browser/specs/mfa.spec.ts, tests/browser/specs/account-mfa.spec.ts]
---

# Multi-factor sign-in for privileged actions

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can add an authenticator app to your account, so that signing in also asks for a code from your phone. The product calls this **Two-step sign-in**.

Anyone can set it up. Owners and admins need it, because some changes that only they can make always ask for a recent code.

## Set it up

You need an authenticator app that makes time-based codes.

1. Select your name in the menu. This opens **Security**.
2. Press **Set up authenticator app**.
3. Enter your password, if your account has one, and press **Set up authenticator app** again.
4. In your app, choose to enter a setup key, and type the key you see. There is no picture to scan. On a phone, you can use **Open in an authenticator app on this device** instead.
5. Save the 10 recovery codes somewhere private. They are not shown again, and each works once.
6. Enter the code your app shows, and press **Confirm and turn on**.

**Security** then shows **Two-step sign-in is on**. Nothing changes until you finish step 6. If you leave before that, open **Already saved a setup key?** and enter a code from your app.

It protects your account in every organization you belong to.

## Sign in with a code

After your password, **Confirm your sign-in** asks for a code. Choose **Authenticator app** or **Recovery code** under **Code type**, enter the code, and press **Confirm sign-in**. [Company sign-in](sso.md) asks for it too.

## When a change asks for a code

If you have not entered a code recently, a sensitive change opens **Confirm it is you**. Enter a code and press **Confirm and continue**. You go back to where you were. Then make the change again.

A code counts for 15 minutes unless your company chose another time. It counts only in the browser where you entered it. The code you sign in with counts too.

| When | What asks for a code |
|---|---|
| Always | Publishing an assistant or a workflow, deciding a publication review, and installing a ready-made workflow |
| Always | Installing a pack |
| Always | Going back to an earlier version of an assistant or a pack |
| Always | Testing a model, turning it on, and approving company information for it to work on |
| Always | Making a custom record less sensitive |
| Always | Changing company sign-in, provisioning tokens, these security rules, and whether files shared with the whole company reach people here |
| If an owner turned it on | Managing people and teams, shared connections, skills, meeting settings and company settings, importing data, and [closing your account](closing-your-account.md) |

Setting a [retention](retention.md) rule and placing or releasing a [legal hold](legal-hold.md) do not ask for a code.

## Choose the rules for your company

Only an owner can change these. They are on **Security**, under **Company confirmation rules**, and everyone can read them.

- **Also require a recent code for administration** adds the last row of the table. It is off until an owner turns it on.
- **Ask for another code after** sets how long a code counts, from 1 minute to 60 minutes.

Press **Save security settings**. Saving asks for a recent code.

Before you turn on the first rule, look at **Who has set up an authenticator app**. Only owners and admins see this list. Anyone marked **Not set up** has to set up the app before they can make those changes.

## If you lose your phone

- **You have a recovery code.** Use it to sign in. Then open **Security**, then **Manage authenticator app**. To move to a new phone, turn two-step sign-in off with another recovery code, and set it up again.
- **You have neither.** Ask whoever runs Ensemus for your company. They can reset it after checking that it is you. No one in your organization has a button for this.

On the same page, **Replace recovery codes** gives you a new set and cancels the old one. **Turn off two-step sign-in** removes the app and every recovery code. Both ask for your password, if you have one, and a code.

## What it cannot do

- **It cannot make everyone use two-step sign-in.** The rules cover sensitive changes, not signing in.
- **It sends no codes by text message or email.**

## When it refuses

| You see | What it means | What to do |
|---|---|---|
| Those details could not be used. Check them, or wait for the next app code. | The password or code is wrong, or the code was already used | Wait for a new code. Check your phone's clock |
| Too many attempts. Wait before trying a new code. | There were too many tries. After 10 wrong codes in a row, no code works for 15 minutes | Wait, then try once |
| Set up an authenticator app first. | This change needs a code, and you have no app set up | Set it up, then make the change again |
| An authenticator setup is already waiting. | You started before and did not finish | Enter a code from the key you saved. If you lost the key, ask whoever runs Ensemus to reset it |
| Sign in again, then restart setup. | Your sign-in is not recent enough, or it changed during setup | Sign in again, through your company if that is how you sign in |
