---
title: Secrets and key rotation
audience: operator
area: op-install
tickets: [FOUND-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/compose/compose.yaml, infrastructure/compose/postgres/10-provision.sh, infrastructure/compose/temporal/temporal-start.sh, infrastructure/scripts/generate-install-secrets.mjs, infrastructure/scripts/check-compose-secrets.mjs, infrastructure/scripts/generate-test-secrets.mjs, packages/config/src/index.ts, packages/secrets/src/broker.ts, packages/workflows/src/codec.ts, packages/auth/src/index.ts, apps/web/start.mjs, apps/web/src/server/runtime.ts, workers/workflow/src/connector-worker.ts, workers/workflow/src/main.ts, workers/workflow/src/ops-sealing.ts, workers/workflow/src/sealing-keys.ts, infrastructure/compose/compose.sealing-rotation.yaml, packages/database/migrations/0931_sealing_key_rotation.sql, docs/00-foundation/adr/ADR-024-build-start-runtime-contracts.md, docs/00-foundation/adr/ADR-025-m1-implementation-decisions.md, docs/00-foundation/adr/ADR-026-tombstones-survive-restore.md, docs/specifications/implementation-backlog.csv, apps/web/src/server/api.ts, infrastructure/compose/postgres/upgrade-roles.sh, infrastructure/compose/postgres/upgrade-roles.sql, infrastructure/compose/postgres/upgrade-roles-workers.sql, infrastructure/compose/postgres/upgrade-roles-mail.sql, infrastructure/compose/postgres/upgrade-roles-m8.sql, infrastructure/compose/postgres/provision-federation.sh, infrastructure/compose/postgres/provision-marketplace.sql, infrastructure/compose/compose.backup.yaml, infrastructure/compose/compose.sandbox.yaml, infrastructure/compose/compose.residency.yaml, infrastructure/compose/sandbox.md, infrastructure/compose/sovereign/compose.sovereign.yaml, infrastructure/scripts/evaluation-key.mjs, workers/workflow/src/agent-main.ts, workers/workflow/src/mail-worker.ts, workers/workflow/src/alerts/config.ts, workers/workflow/src/connector-composition.ts, workers/workflow/src/checkout-composition.ts, packages/auth/src/mfa.ts, packages/auth/src/restore.ts, workers/workflow/src/identity-operator.ts, packages/database/migrations/0905_api_keys_and_webhooks.sql, packages/application/src/client-portal.ts, packages/database/migrations/0919_public_doors.sql]
tests: []
---

# Secrets and key rotation

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

This page covers the secret files used by the base stack and optional Compose profiles, including **the one key that cannot be rotated safely today**.

## Do not store real provider credentials yet

The way Ensemus seals credentials is in ADR-024 D5. The backlog ticket for it, `FOUND-05`, is waiting on an outside security review, and its acceptance says that review must finish before any real credential is stored. Until then, use only generated test values for provider keys and mail passwords, against local test services.

The files on this page are the install's own keys and passwords, and you have to have them for the stack to run at all. Make them properly anyway, and treat them as secrets.

## Where they live

Every file sits in `.local/secrets`, in the repository's top folder. `compose.yaml` names these paths directly, except for three that a setting can move, and mounts each file at `/run/secrets` in only the containers listed for it. The `.local` folder is ignored by git, and `.dockerignore` keeps it out of the image builds.

**File permissions.** Compose mounts each file with its permissions from the host, and the containers do not run as root, so each file has to be readable by everyone (`644`), as the generator makes them. Protect the folder instead, so that only the account running Compose can open it:

```sh
chmod 700 .local/secrets
```

If a container reports that it cannot read a secret, check the mode on the mounted file.

Anyone who can run Docker on this host can read every one of these files, from the host or through a container. Limit who has that.

## Who gets what

| File | Given to | What it is | Form |
|---|---|---|---|
| `db_superuser_password` | `postgres`, `provision-roles`, `provision-federation`, `pg-backup`, `pg-drill` | The `postgres` superuser. It creates the database on an empty data folder. The other four log in with it each time they run | Hex |
| `db_migrator_password`, `db_migrator_url` | `postgres`, `migrate`, `isolation-report`, `residency-profile` | Schema owner | Hex, and a URL |
| `db_app_password`, `db_app_url` | `postgres`, `web` | Tenant data through row-level security | Hex, and a URL |
| `db_agent_password`, `db_agent_url` | `postgres`, `provision-roles`, `agent-worker`, `restore-reconcile` | Agent worker's database login | Hex, and a URL |
| `db_worker_password`, `db_worker_url` | `postgres`, `provision-roles`, `worker`, `federation-worker`, `sandbox-worker`, `restore-reconcile` | Workflow worker's database login | Hex, and a URL |
| `db_connector_password`, `db_connector_url` | `postgres`, `provision-roles`, `connector-worker` | Connector worker's database login | Hex, and a URL |
| `db_knowledge_password`, `db_knowledge_url` | `postgres`, `provision-roles`, `knowledge-worker` | Knowledge worker's database login | Hex, and a URL |
| `db_mailer_password`, `db_mailer_url` | `provision-roles`, `mail-worker`, `alert-worker` | The database login of the mail and alert workers | Hex, and a URL |
| `db_federation_password`, `db_federation_url` | `provision-federation`, `federation-worker` | Federation worker's separate database login | Hex, and a URL |
| `mail_relay_password` | `mail-worker` | Relay password supplied by its operator | Provider-supplied text |
| `telegram_bot_token` | `alert-worker` | Your Telegram bot's token | Provider-supplied text, or `off` |
| `speech_key` | `alert-worker`, with `compose.speech.yaml` | Your speech service's key | Provider-supplied text |
| `web_push_private_key` | `alert-worker` | Signs browser alerts. Its public half is the setting `ENSEMUS_WEB_PUSH_PUBLIC_KEY` | A VAPID private key, or `off` |
| `sandbox_runner_token` | `sandbox-worker`, and your runner | Lets the worker hand jobs to the runner | At least 32 random bytes, as text |
| `sandbox_objects_access_key`, `sandbox_objects_secret_key` | `sandbox-worker` | A store identity for reading skill files only, which you create | Text |
| `license_trust_root` | `web`, `worker`, in the Sovereign bundle | Public keys that signed licenses are checked against. Not a secret | JSON |
| `db_auth_password`, `db_auth_url` | `postgres`, `web`, `auth-restore` | Sign-in tables | Hex, and a URL |
| `db_dispatcher_password`, `db_dispatcher_url` | `postgres`, `dispatcher`, `restore-reconcile`, `isolation-report` | Outbox | Hex, and a URL |
| `db_secrets_password`, `db_secrets_url` | `postgres`, `worker`, `agent-worker`, `connector-worker` | The `secrets` schema | Hex, and a URL |
| `db_temporal_password` | `postgres`, `temporal`, `temporal-schema` | Temporal's database | Hex |
| `objects_access_key`, `objects_secret_key` | `migrate`, `web`, `worker`, `agent-worker`, `knowledge-worker`, `federation-worker`, `restore-reconcile`, `isolation-report` | The store's main identity, which is an administrator of the whole store | Hex |
| `objects_ledger_access_key`, `objects_ledger_secret_key` | `dispatcher` | Reaches only the `tombstone-ledger/` prefix. See [After a restore](after-a-restore.md) | Hex |
| `objects_backup_access_key`, `objects_backup_secret_key` | `pg-backup-offsite` | Can read, write and list only the backup bucket | Hex |
| `objects_identity.json` | `objects` | Lists the object-store identities and what each may do | JSON |
| `auth_secret` | `web`, `auth-restore` | Signs session cookies. Encrypts provider tokens from sign-in, and everyone's two-step sign-in keys and recovery codes | 32 bytes, base64 |
| `next_server_actions_key` | `web` | Encrypts Server Action data for this deployment, in place of the key built into the image | 32 bytes, base64 |
| `temporal_codec_key` | Temporal workers and `dispatcher` | Encrypts what Temporal stores | 32 bytes, base64. Anything else stops the process |
| `sealing_public_key.pem` | `web` | Seals credentials people submit | RSA 3072, SPKI PEM |
| `sealing_private_key.pem` | `worker`, `agent-worker`, `connector-worker`, `mail-worker` | Unseals credentials | RSA 3072, PKCS8 PEM |
| `sealing_previous_private_key.pem` | The same four, only with `compose.sealing-rotation.yaml` | The sealing key before this one, while you change it. It opens and never seals | RSA 3072, PKCS8 PEM |
| `evaluation_signing_key.pem` | `agent-worker` | Signs the checks an assistant has to pass before it is published | Ed25519, PKCS8 PEM |
| `evaluation_public_key` | `web` | Checks that signature. It cannot make one | One line, a key id and a public key |

**Secrets that have no file until you add one.** `compose.yaml` names a path for these and mounts nothing, or does not mention them at all. Each needs an override file that mounts it:

| Secret | Read by | When you need it |
|---|---|---|
| The Google and Microsoft OAuth client secrets | `connector-worker`, through `ENSEMUS_OAUTH_GOOGLE_CLIENT_SECRET_FILE` and `ENSEMUS_OAUTH_MICROSOFT_CLIENT_SECRET_FILE` | With that provider's client ID set |
| The Paddle API key | `connector-worker`, through `ENSEMUS_PADDLE_API_KEY_FILE` | With `paddle` as a checkout provider |
| The OIDC client secret | `web`, with `compose.sign-in.yaml` | With `ENSEMUS_OIDC_DISCOVERY_URL` set. See [identity providers](identity-providers.md) |
| Database URLs for `ensemus_operator`, `ensemus_support`, `ensemus_eraser` and `ensemus_marketplace` | The operator commands | Only for those commands. The first three roles cannot log in until you let them, and the last does not exist until you create it. See [configuration](configuration.md) |

**Secrets that live in the database.** People make these in the product, so they have no file:

| What | How it is stored |
|---|---|
| API keys, client portal links, and the addresses for rules and shared inboxes | Only as a SHA-256 hash. Nobody can read one back, so a lost one has to be made again |
| Signing secrets of webhooks to other systems | Sealed to the sealing key, like a connection's secret. `web` can make one and cannot read it back. `worker` opens it with the private key to sign each message. **Before migration 0919 they were plain text**, so treat any from then as exposed. The migration drops them and pauses those webhooks, and each one has to be removed and added again |

## Creating secrets for a new installation

From the repository root, run this with Node.js 24:

```sh
node infrastructure/scripts/generate-install-secrets.mjs
```

The command requires a new `.local/secrets` directory. It generates the database passwords and matching connection URLs, three runtime keys, the RSA sealing pair, the key pair for assistant checks, and credentials for the main object store, tombstone ledger and optional backup bucket. It creates the directory with mode `700` and sets each file to `644` so the containers can read their own mounts. An existing directory is preserved. Keep its keys to retain access to existing encrypted data.

An installation made before assistants were checked by the agent worker has no `evaluation_signing_key.pem`. Add that pair, and nothing else, before you upgrade:

```sh
node infrastructure/scripts/generate-install-secrets.mjs --add-evaluation-key
```

If you enable the optional mail profile, set `ENSEMUS_MAIL_PASSWORD_FILE` in the Compose settings to the absolute path of the relay password file. The generator supplies the mailer database credentials. The relay password comes from your relay operator.

For the optional `alerts` profile, the generator makes no files either. `telegram_bot_token` and `web_push_private_key` both have to exist, and the one you do not use holds the word `off`. `ENSEMUS_TELEGRAM_BOT_TOKEN_SECRET_FILE` and `ENSEMUS_WEB_PUSH_PRIVATE_KEY_SECRET_FILE` name other paths for them. The three sandbox files are yours to make as well, as `infrastructure/compose/sandbox.md` describes.

Before starting the stack, check the mounts for the Compose files and profiles you intend to use. The same `compose` helper is defined in [Installing with Docker Compose](install-compose.md).

```sh
compose config --format json | node infrastructure/scripts/check-compose-secrets.mjs
```

For disposable trials and CI fixtures, use `node infrastructure/scripts/generate-test-secrets.mjs`. That command can fill missing fixture files and rewrites the object-store identity file.

**Use hex for your own passwords.** Percent-encode any characters that have meaning in a URL. The raw password in the password file and the decoded password in the URL must match.

## Keep a copy, away from this host

A database backup does not hold these. Losing some of them costs more than losing others:

| If you lose | What happens |
|---|---|
| `sealing_private_key.pem` | Every sealed credential can never be opened again, and has to be entered again |
| `temporal_codec_key` | Running and paused workflows can no longer be decoded |
| `auth_secret` | Everyone is signed out. **Nobody who uses two-step sign-in can get back in** until you reset it for them, one by one. See below. Provider tokens stored from sign-in cannot be read until the next sign-in |
| Any database password | Reset it. See below |
| `objects_*` | Make new ones. See below |

Keep the copy encrypted, in a different place from your database backups. Whoever has both has everything.

## Changing them

Replacing a file does not change a running container, so each change ends by recreating what uses it. Where a change has a cost to people, the table says so.

Nothing in this section has been run. No test in this project changes any of these on a running stack, so try it on a copy first.

| File | Can you change it today | What it costs |
|---|---|---|
| Database passwords and URLs | Yes, in two places | Services restart |
| `objects_*` and the identity file | Yes | File access stops briefly |
| `auth_secret` | Only with work for each person who uses two-step sign-in | Everyone is signed out, and those people are locked out until you reset their second step. See below |
| `next_server_actions_key` | Yes, there is one value at a time | Pages already open have to be reloaded |
| `temporal_codec_key` | **No safe way today** | See below |
| Sealing key pair | Yes, with one command and the old key kept for a while | The workers and `web` restart. Links in mail already waiting keep the old key in use for up to 7 days. See below |
| `evaluation_signing_key.pem` and `evaluation_public_key` | Yes, together | Checks signed with the old key stop counting, so an assistant has to pass its checks again before it can be published |
| `mail_relay_password`, `telegram_bot_token`, `speech_key` | Yes, with the provider first | `mail-worker` or `alert-worker` restarts |
| `web_push_private_key` | Yes, with its public half | People have to turn browser alerts on again |

### Database passwords

For most roles the password file is only read on an empty data folder, so changing the file does not change the database. These are `ensemus_app`, `ensemus_auth`, `ensemus_dispatcher`, `ensemus_secrets`, `ensemus_migrator`, `temporal` and `postgres`. Change the role first, then both files. `\password` prompts for the value, which keeps it out of your shell history and the process list:

```sh
compose exec postgres psql -U postgres -d postgres
```

```text
\password ensemus_app
\q
```

Then put the same value in `.local/secrets/db_app_password`, change the password in `.local/secrets/db_app_url`, and recreate what uses it:

```sh
compose up -d --no-deps --force-recreate --wait web
```

**The worker logins are different.** `provision-roles` sets the passwords of `ensemus_agent`, `ensemus_worker`, `ensemus_connector`, `ensemus_knowledge` and `ensemus_mailer` from their files on every `compose up`. So change the two files and not the role. A password you set with `\password` alone is put back at the next `up`. For example, for `ensemus_worker`:

```sh
compose run --rm --no-deps provision-roles
compose up -d --no-deps --force-recreate --wait worker
```

**For `ensemus_federation`,** run `provision-federation` in place of `provision-roles`. It changes the password only while `ENSEMUS_CROSS_ORG_ENABLED` is `true`. With it off, the job exits 0 and changes nothing, so the old password still works. If you have turned that feature off, change the role with `\password ensemus_federation` as well as the two files.

| Role | Files to change | Recreate |
|---|---|---|
| `ensemus_app` | `db_app_password`, `db_app_url` | `web` |
| `ensemus_agent` | `db_agent_password`, `db_agent_url` | `agent-worker` |
| `ensemus_worker` | `db_worker_password`, `db_worker_url` | `worker`, and `federation-worker` and `sandbox-worker` if enabled |
| `ensemus_connector` | `db_connector_password`, `db_connector_url` | `connector-worker` if enabled |
| `ensemus_knowledge` | `db_knowledge_password`, `db_knowledge_url` | `knowledge-worker` |
| `ensemus_mailer` | `db_mailer_password`, `db_mailer_url` | `mail-worker` and `alert-worker` if enabled |
| `ensemus_federation` | `db_federation_password`, `db_federation_url` | `federation-worker` if enabled |
| `ensemus_auth` | `db_auth_password`, `db_auth_url` | `web` |
| `ensemus_dispatcher` | `db_dispatcher_password`, `db_dispatcher_url` | `dispatcher` |
| `ensemus_secrets` | `db_secrets_password`, `db_secrets_url` | `worker`, `agent-worker`, and `connector-worker` if enabled |
| `ensemus_migrator` | `db_migrator_password`, `db_migrator_url` | Nothing. `migrate` reads it on its next run |
| `temporal` | `db_temporal_password` | `temporal`, then `dispatcher` and every worker that polls Temporal |
| `postgres` | `db_superuser_password` | `pg-backup` if you use `compose.backup.yaml`. `provision-roles` logs in with this file on every `up`, so if the file and the role disagree, it fails and `migrate` does not run |

**How to tell it worked:** use the service, then look for `errorCode` `28P01` in its log, which means the URL and the role disagree. For `ensemus_auth`, sign in. **Healthy in `compose ps` is not proof.** The check on `web` uses only `ensemus_app`, and several workers connect only when there is work, or keep running and log each failed try.

### File storage keys

`objects` reads its identities when it starts. To change a pair, write the new values to its two key files and update the matching identity's `credentials` in `objects_identity.json`. Keep the other identities and the existing `actions`. Recreate the store first and the services that use the key after it. For example, to rotate the ledger pair:

```sh
compose up -d --no-deps --force-recreate --wait objects
compose up -d --no-deps --force-recreate --wait dispatcher
```

**How to tell it worked:** `https://localhost:8443/api/health/ready` does not cover the store, so upload a file to a work item, then download it. For the ledger pair, delete a test file, then see that the backlog stays at zero:

```sh
compose run --rm --no-deps dispatcher node dist/ledger-backlog.js
```

**Rotate the ledger pair whenever you find a forged entry,** because the same key can write another. See [After a restore](after-a-restore.md).

### `auth_secret`

The code reads one value, and there is no setting for an old one. Everyone is signed out when `web` is recreated, and has to sign in again. API keys and client portal links do not depend on it, so they go on working.

**This locks out everyone who uses two-step sign-in.** Their authenticator keys and recovery codes are encrypted with this value, so under a new one neither their app nor a recovery code works. That can include you and every owner. List them first, and plan how you will reach them:

```sh
compose exec postgres psql -U postgres -d ensemus -c "select email from identity.users where two_factor_enabled"
```

Keep a copy of the old file. Until people set two-step sign-in up again, putting it back and recreating `web` undoes the change.

```sh
cp -p .local/secrets/auth_secret .local/secrets/auth_secret.old
openssl rand -base64 32 | tr -d '\r\n' > .local/secrets/auth_secret
compose up -d --no-deps --force-recreate --wait web
```

Then turn the second step off for each person on the list, so they can sign in with their password or through their company and set it up again:

```sh
compose run --rm --no-deps -T migrate node dist/identity-operator.js reset-second-factor person@example.invalid
```

Their account is open to anyone who has their password until they set it up again. [Connecting an identity provider](identity-providers.md) says what the command prints. Links already emailed to confirm an address stop working too. When everyone is back in, delete the old copy.

### `next_server_actions_key`

A page already open in a browser holds data encrypted with the old key, so its forms stop working until it is reloaded. Nobody is signed out or locked out.

```sh
openssl rand -base64 32 | tr -d '\r\n' > .local/secrets/next_server_actions_key
compose up -d --no-deps --force-recreate --wait web
```

### `temporal_codec_key`: no safe way today

The codec holds one key and has no way to try an older one. Everything Temporal has stored under the old key, including open workflows, paused approvals and each organization's reminder schedule, becomes unreadable to the worker. **Do not replace it on a running install.** There is no re-encryption command.

If you believe it has leaked, tell your security owner. What it protects is a second layer over payloads that should hold only IDs, so a leak needs someone who can also read Temporal's database, and that database is not published.

### The sealing key pair

The workers can hold two private keys at once: the current one, which seals and opens, and the one before it, which only opens. So you bring in a new pair, move every stored secret to it, and then take the old one away. People enter nothing again.

Choose a quiet time, and have a database backup from today. **Keep the old private key until you have finished all six steps.**

**1. Keep the old key and make a new pair.**

```sh
cd .local/secrets
cp -p sealing_private_key.pem sealing_previous_private_key.pem
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out sealing_private_key.new
openssl pkey -in sealing_private_key.new -pubout -out sealing_public_key.new
chmod 644 sealing_private_key.new sealing_public_key.new
mv sealing_private_key.new sealing_private_key.pem
mv sealing_public_key.new sealing_public_key.pem
cd ../..
```

**2. Give the workers both keys.** Change your `compose` helper so that **every** command until step 6 uses the extra file. Then recreate every worker that opens secrets, in one command. Add `connector-worker` and `mail-worker` to it if you use them:

```sh
compose() { docker compose --env-file .local/ensemus.env -f infrastructure/compose/compose.yaml -f infrastructure/compose/compose.sealing-rotation.yaml "$@"; }
compose up -d --no-deps --force-recreate --wait worker agent-worker
```

**3. Give `web` the new public key.** Only after step 2, because a secret it seals now can be opened only by a worker that has the new key:

```sh
compose up -d --no-deps --force-recreate --wait web
```

**4. Move the stored secrets.**

```sh
compose run --rm --no-deps worker node dist/ops.js sealing reseal
```

It goes organization by organization, through connections, model keys, provider credentials and the signing secrets of webhooks. For each secret it opens the old seal, makes the new one, checks that the new one opens to the same value, and only then replaces it. One that does not open is left exactly as it was. It prints counts and organization IDs, and never a secret. Each organization's audit log gets one entry, `secret.key_change_started`.

You can stop it and run it again. A second run does only what is left.

**5. See that nothing needs the old key.** `reseal` ends with this, and `status` says it again and changes nothing:

```sh
compose run --rm --no-deps worker node dist/ops.js sealing status
```

| It prints | Exit status | What it means | What to do |
|---|---|---|---|
| `sealing.old_key_not_needed` | 0 | Nothing in use is sealed to the old key | Go on to step 6 |
| `sealing.old_key_still_needed`, and `sealing.mail_under_old_key` with a `count` above 0 | 1 | Mail with a link in it waits to be sent. Its link cannot be moved, and goes when the mail is sent or runs out. `waitSeconds` says when the last one runs out, at most 7 days | Wait, then run `status` again |
| The same, with `sealing.secrets_under_old_key` or `sealing.webhooks_under_old_key` above 0 | 1 | Some were not moved. `sealing.company_done` with `failed` above 0, or `sealing.company_failed`, names the organization | Run `reseal` again. If `failed` stays, see below |
| `sealing.refused` with `PREVIOUS_KEY_MISSING` | 2 | The old key was not given, so nothing was changed | Check step 2 |
| `sealing.failed` | 1 or 2 | A database or a key file could not be used | Read its `errorCode`, then run it again |

A secret that still fails was damaged, or was sealed to a key older than both. No worker could open it before this either. Ask that organization to disconnect it and enter it again, or to remove the webhook and add it again.

**6. Take the old key away.** Go back to the helper without `compose.sealing-rotation.yaml`, and recreate the same workers as in step 2. Then move `sealing_previous_private_key.pem` off this host, to where you keep your copy of the keys. **Keep it for as long as you keep any backup made before step 4.** A restored backup holds secrets sealed to the old key, and you would go through steps 2, 4 and 5 again.

**If the old key leaked, this is not enough.** Whoever has it can still open every sealed secret in a copy of the database taken earlier. Change each credential at its provider too, and ask organizations to make their webhooks again.

The offline bundle does not carry `compose.sealing-rotation.yaml`. There, put the same lines in a file of your own and name it in every command.

## When something refuses

| What you see | What it means |
|---|---|
| `Refusing to start: NEXT_SERVER_ACTIONS_ENCRYPTION_KEY_FILE is not set.` | The key file is missing or empty. It will not fall back to the key built into the image |
| `errorCode` `ConfigError` in a log | A required secret is missing, or its file is empty. The original message says which, as `Missing required secret NAME or NAME_FILE` or `NAME_FILE points to an empty file`. The web tier's logs keep only the code |
| `errorCode` `EACCES` | A container could not read a file. Check that it is `644` |
| `errorCode` `Error` as the worker starts | Often `temporal_codec_key` not decoding to 32 bytes |
| `errorCode` `28P01` | A database password is wrong. The URL and the role disagree |
| A file in the store refused with status 403 | The identity does not reach it. This is what the ledger identity should get for a customer's file |

## If a secret leaks

- **What a compromised web tier holds** is in [What you are running](overview.md). It does not hold the private sealing key or the codec key.
- **`db_superuser_password`:** it reaches every row of every tenant, past row-level security. Change the role and the file at once, end the open `postgres` connections as for a database login below, and tell your security owner.
- **`evaluation_signing_key.pem`:** whoever has it can sign a passing check for an assistant that did not pass. Delete both files, run `node infrastructure/scripts/generate-install-secrets.mjs --add-evaluation-key`, and recreate `web` and `agent-worker`.
- **`objects_ledger_*`:** whoever has it can refuse any tenant by writing one object, and can write entries naming files. It cannot read or delete a customer's file. Rotate it, and read [After a restore](after-a-restore.md).
- **`objects_access_key`:** it reaches every file in the store. Rotate it and tell your security owner.
- **`auth_secret`:** rotate it as above, which signs everyone out and locks out people who use two-step sign-in until you reset it for them.
- **A database login:** change the password as above, then end the connections already open. A new password does not close them, so whoever is connected stays connected. For `ensemus_app`, run this as `postgres`, after you recreate what uses the login. The services connect again by themselves:

  ```sh
  compose exec postgres psql -U postgres -d postgres -c "select pg_terminate_backend(pid) from pg_stat_activity where usename = 'ensemus_app' and pid <> pg_backend_pid()"
  ```

  Row-level security limits `ensemus_app` to a bound tenant, but whoever holds the login can bind any tenant.

  `ensemus_worker` can read the sealed signing secrets of webhooks to other systems, which are no use without the private sealing key. If that key may have leaked as well, ask each organization that has a webhook to remove it and add it again, which makes a new secret.

A leak of customer data can carry duties of its own, which are for your organization to work out.
