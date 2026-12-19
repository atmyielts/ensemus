---
title: Connecting an identity provider
audience: operator
area: op-install
tickets: [ID-03, ID-04, ID-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/server/runtime.ts, packages/auth/src/index.ts, apps/web/src/app/sign-in/page.tsx, infrastructure/compose/compose.yaml, infrastructure/compose/compose.test.yaml, tests/integration/auth.test.ts, docs/00-foundation/adr/ADR-024-build-start-runtime-contracts.md, docs/00-foundation/adr/ADR-025-m1-implementation-decisions.md, docs/05-operations/05-container-deployment-runbook.md, packages/auth/src/sso.ts, packages/auth/src/endpoints.ts, packages/auth/src/idp-challenge.ts, packages/application/src/product/sso.ts, packages/database/src/auth.ts, packages/database/src/sso-operator.ts, packages/database/src/sso-fingerprint.ts, packages/database/migrations/0401_product_depth_security.sql, workers/workflow/src/identity-operator.ts, apps/web/src/app/sign-in/sso/page.tsx, apps/web/src/app/o/[organizationId]/security/sso/page.tsx, apps/web/src/server/scim.ts, tests/integration/sso.test.ts, tests/integration/oidc-primary.test.ts]
tests: []
---

# Connecting an identity provider

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Ensemus has its own accounts, with email and password, built into the web tier. No identity provider is needed. There are two ways to add one, and they share nothing:

- **An organization's own provider, over SAML.** An owner or admin sets it up in the product, and you check it before it can be turned on. This works from the sign-in page. See [An organization's own provider](#an-organizations-own-provider) below.
- **One provider for the whole deployment, over OIDC.** You set it up here, in Steps 1 to 4. **That is only partly finished today, so read the next section before you plan around it.**

## What works and what does not

| Thing | State |
|---|---|
| Local accounts | Work, and need nothing on this page |
| An organization's own SAML provider | Works, once you have checked its domain. An organization can have more than one |
| Removing someone when their provider removes them | Works for people who sign in through an organization's SAML provider, with a provisioning token (SCIM). It can switch a person's access off and on again. It cannot create people or change roles |
| Two-step sign-in | Works, for local accounts and company accounts. Each person turns it on for themselves |
| The deployment-wide OIDC sign-in flow, with PKCE | The code is there. A test does a full round trip against a mock provider, through the library, without going through the deployed stack |
| A button for OIDC on the sign-in page | **Not there.** `Sign in through your company` leads to the SAML sign-in of an organization, and not to this. Nothing a person can click starts OIDC |
| Compose passing the OIDC settings to `web` | **Not there.** `compose.yaml` does not name them, so setting them in your settings file does nothing. Step 3 adds them |
| More than one OIDC provider | Not possible. The code has one, named `company-sso` |

So you can connect an OIDC provider today and check the flow, but people cannot use it from the page until a button exists. This has been reported to the project.

## An organization's own provider

People in the organization follow [Company sign-in](../user/sso.md). Your part is the check in the middle: **the connection cannot be turned on until you have said that the domain is theirs.** Anyone who could skip that check could sign in as people of another company.

The browser carries every SAML message, and the metadata is pasted in and never fetched. So `web` needs no route to the provider.

### Check outside the product first

The owner or admin gives you the **Connection reference**, such as `saml-` and a long ID, and the **Configuration fingerprint, for the domain check**. Before you run anything:

- **The domain is theirs.** For example, ask them to publish a DNS record you choose, and look it up.
- **The person asking speaks for that company.** Reach them by a route you already had, and not by replying to the message.
- **The signing certificate is theirs.** Get its SHA-256 fingerprint from their IT team by another route.

### Look at what they set up

`compose` is the helper from [Installing with Docker Compose](install-compose.md). The command runs in the `migrate` service, which holds the database login it needs.

```sh
compose run --rm --no-deps -T migrate node dist/identity-operator.js inspect-sso-provider CONNECTION_REFERENCE
```

It changes nothing. It prints no metadata, key or personal detail:

| Field | Compare it with |
|---|---|
| `organizationId` | The customer you think you are helping |
| `domain` | The domain you checked |
| `identityProviderIssuer`, `entryPoint` | What their IT team says their provider uses. `entryPoint` leaves out anything after a `?`, and `entryPointHasQuery` says if there was something |
| `signingCertificateSha256` | The fingerprint you got by another route |
| `expectedSha256` | The fingerprint the owner or admin reads on their page |

### Say the domain is verified

Give the same reference, and the `expectedSha256` you have just reviewed:

```sh
compose run --rm --no-deps -T migrate node dist/identity-operator.js verify-sso-domain CONNECTION_REFERENCE REVIEWED_SHA256
```

| It prints | Exit status | What it means | What to do |
|---|---|---|---|
| `verified` | 0 | The domain is marked as theirs, for exactly the settings you reviewed | Tell them. The connection shows **Ready to activate**, and they turn it on |
| `not_found` | 1 | No connection has that reference. `inspect-sso-provider` prints the same | Check the reference |
| `review_required` | 1 | The last value is not 64 lower-case hex characters | Copy `expectedSha256` again |
| `configuration_changed` | 1 | The settings changed after you looked | Inspect again, and check again from the start |
| A line with `identity_operator.failed` and `errorCode` `23505` | 1 | Another connection already has this domain verified, in this organization or another one. One domain belongs to one connection, and no command frees it | Stop, and find out which of the two is right |
| A line with `identity_operator.failed` and another `errorCode` | 1 | The database could not be reached, or the stored settings are not valid | Check `postgres`. If it is up, ask them to paste their metadata again |
| A line starting `Usage:` | 2 | A value is missing, or the command name is wrong | Fix the command |

**Verifying turns nothing on and signs nobody out.** It marks the domain and the time. If they later save different provider settings, the connection goes off, its domain check is cleared, and you do this again.

**Nothing writes down who ran it.** No audit log records either command, for you or for the organization. Keep your own note of who asked, what you checked and the SHA-256.

## Someone who has lost their second step

A person who has lost their phone and their recovery codes cannot get back in alone, and nobody in their organization can do it for them. See [Two-step sign-in](../user/mfa.md).

**Be sure who is asking.** This takes a protection off their account in every organization they belong to. Call them back on a number you already had, or ask an owner who knows them. Then use their email address exactly as it is stored:

```sh
compose run --rm --no-deps -T migrate node dist/identity-operator.js reset-second-factor person@example.invalid
```

| It prints | Exit status | What it means |
|---|---|---|
| `reset` | 0 | Two-step sign-in is off, and the authenticator app and recovery codes are gone. An account that never had it on prints this too |
| `not_found` | 1 | No account has that address, letter for letter. Nothing changed |
| A line with `identity_operator.failed` | 1 | The database could not be reached. Nothing changed |
| A line starting `Usage:` | 2 | The address is missing, or the command name is wrong |

- **The password stays the same.** They sign in with it, or through their company, and set two-step sign-in up again.
- **Sessions stay open.** They forget every code and company sign-in they had proven. So a sensitive change asks again, and an organization that requires company sign-in asks members and admins to go through it again. If you think someone else is in the account, this is not enough: change the password too.
- **Nothing writes down who ran it.** Keep your own note of who asked and how you knew them.

## How the deployment-wide OIDC client behaves

The rest of this page is about `company-sso` only.

- **Anyone your provider lets in gets an Ensemus account,** even with `ENSEMUS_ALLOW_SIGNUP=false`. That setting closes email and password sign-up only. So limit who can use this client at your provider.
- **An account gives access to nothing but itself.** Someone with a new account can see no organization until they are invited, and can create one of their own.
- **It asks for** the `openid`, `email` and `profile` scopes, using the authorization-code flow with PKCE.
- **Provider tokens** are encrypted using `auth_secret` before they are stored.
- **Sessions** last 7 days, and renew once a day while in use. This is set in the code, not by a setting.
- **Two-step sign-in still applies.** An account that has it on is asked for a code after coming back from the provider.
- **Not tested:** what happens when a provider's address matches an existing password account. Try that on a test install before you rely on either answer.

## Step 1: Register a client at your provider

Use the authorization-code flow. The redirect address is your `ENSEMUS_PUBLIC_URL`, followed by a fixed path:

```text
https://ensemus.example.invalid:8443/api/auth/callback/company-sso
```

Have your provider send an email claim. Note the client ID, the client secret and the provider's discovery address, which normally ends in `/.well-known/openid-configuration`.

While the review in [Secrets and key rotation](secrets.md) is outstanding, use a test client on a test provider, and not a real one.

## Step 2: Put the client details in files

```sh
printf '%s' 'the client id' > .local/secrets/oidc_client_id
printf '%s' 'the client secret' > .local/secrets/oidc_client_secret
chmod 644 .local/secrets/oidc_client_id .local/secrets/oidc_client_secret
```

The first two commands leave the values in your shell history if your shell keeps one, so clear that afterwards, or write the files with an editor.

## Step 3: Pass them to the web tier

`compose.yaml` does not carry these, so add a small file of your own at `.local/compose.oidc.yaml`. Paths in it are relative to `infrastructure/compose`, not to this file:

```yaml
services:
  web:
    environment:
      ENSEMUS_OIDC_DISCOVERY_URL: https://idp.example.invalid/.well-known/openid-configuration
      ENSEMUS_OIDC_CLIENT_ID_FILE: /run/secrets/oidc_client_id
      ENSEMUS_OIDC_CLIENT_SECRET_FILE: /run/secrets/oidc_client_secret
    secrets:
      - oidc_client_id
      - oidc_client_secret

secrets:
  oidc_client_id: { file: ../../.local/secrets/oidc_client_id }
  oidc_client_secret: { file: ../../.local/secrets/oidc_client_secret }
```

Then change your `compose` helper so that **every** command from now on uses it. Otherwise the next `up` removes the settings again:

```sh
compose() { docker compose --env-file .local/ensemus.env -f infrastructure/compose/compose.yaml -f .local/compose.oidc.yaml "$@"; }
compose up -d --no-deps --force-recreate --wait web
```

## Step 4: Check the flow starts

There is no button, so ask the sign-in route directly. Use your own public address for both the URL and the `origin`:

```sh
curl --cacert ensemus-root.crt -s -X POST https://localhost:8443/api/auth/sign-in/social \
  -H 'content-type: application/json' -H 'origin: https://localhost:8443' \
  -d '{"provider":"company-sso","callbackURL":"/"}'
```

**Success:** a JSON answer with a `url` at your provider, holding `code_challenge=`. Opening that address should take you to your provider's sign-in, and after that back to the path in Step 1.

This reads the provider's discovery address, so `web` has to be able to reach it.

## When it refuses

| What you see | What it means | What to do |
|---|---|---|
| Every page fails, and the `web` log has `errorCode` `ConfigError` | `ENSEMUS_OIDC_DISCOVERY_URL` is set, and a client ID or secret is missing or empty. The web tier builds everything together, so this stops all of it, **including password sign-in** | Fix the files, or remove the override |
| Status 403 from Step 4 | `callbackURL` is a full address outside your `ENSEMUS_PUBLIC_URL`. If the request carries a cookie, the `origin` has to match too | Use a path such as `/`, and your own `origin` |
| Status 404 with `PROVIDER_NOT_FOUND` from Step 4 | `web` did not get the settings, or could not read the discovery address | Check Step 3, and run `compose exec -T web ls /run/secrets`. Then check that `web` can reach your provider |
| Your provider says the redirect address is wrong | The address registered in Step 1 is not exact | Compare them, including the port |
| An error after coming back from your provider | Look in the `web` log for `auth.callback_failed` or `auth.error` and its `errorCode`. The log leaves out addresses and SQL on purpose | Check that your provider sends an email claim |

## An outside connection

An OIDC provider means the web tier connects to something outside the stack. An organization's SAML provider does not. The project's outbound gate runs with no provider configured, so that traffic is not part of what it counts. On a Sovereign site, an OIDC provider has to be on your own network, and your site's firewall decides what `web` can reach. See [Outbound traffic](outbound-traffic.md).

## Turning it off

Go back to the helper with no override, then recreate `web`. People who signed in through the provider keep their accounts and organizations, and have no password, so they cannot sign in until it is connected again or you give them another way in.

```sh
compose() { docker compose --env-file .local/ensemus.env -f infrastructure/compose/compose.yaml "$@"; }
compose up -d --no-deps --force-recreate --wait web
```

## For tests only

`compose.test.yaml` has an `oidc-mock` service under the `test-oidc` profile, with the client ID `ensemus` and a made-up user. It takes anyone, and is for the project's own tests. Never connect it to anything real.
