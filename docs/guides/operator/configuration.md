---
title: Configuration reference
audience: operator
area: op-install
tickets: [FOUND-04]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [packages/config/src/index.ts, packages/config/src/business.ts, packages/config/src/checkout.ts, packages/config/src/isolation.ts, packages/config/src/model-routes.ts, packages/config/src/sovereign.ts, packages/config/src/tenancy.ts, packages/telemetry/src/client-address-watch.ts, infrastructure/compose/compose.yaml, infrastructure/compose/compose.backup.yaml, infrastructure/compose/compose.business.yaml, infrastructure/compose/compose.capture.yaml, infrastructure/compose/compose.malware-scan.yaml, infrastructure/compose/compose.models.yaml, infrastructure/compose/compose.public.yaml, infrastructure/compose/compose.residency.yaml, infrastructure/compose/compose.sandbox.yaml, infrastructure/compose/compose.suites-live.yaml, infrastructure/compose/compose.test.yaml, infrastructure/compose/sovereign/compose.sovereign.yaml, infrastructure/compose/proxy/Caddyfile, infrastructure/compose/temporal/setup-namespace.sh, infrastructure/compose/postgres/provision.sql, infrastructure/compose/postgres/provision-marketplace.sql, infrastructure/compose/postgres/upgrade-roles.sh, infrastructure/compose/postgres/upgrade-roles-m8.sql, infrastructure/compose/postgres/backup/base-backup.sh, infrastructure/compose/postgres/backup/offsite.sh, infrastructure/compose/postgres/backup/restore-drill.sh, infrastructure/compose/postgres/backup/archive-wal.sh, infrastructure/containers/Dockerfile.web, infrastructure/containers/Dockerfile.worker, apps/web/start.mjs, apps/web/next.config.ts, apps/web/src/instrumentation.ts, apps/web/src/server/api.ts, apps/web/src/server/oauth.ts, apps/web/src/server/runtime.ts, apps/web/src/server/skill-runtime.ts, workers/workflow/src/agent-composition.ts, workers/workflow/src/agent-main.ts, workers/workflow/src/agent-settings.ts, workers/workflow/src/alerts/config.ts, workers/workflow/src/business-connectors.ts, workers/workflow/src/checkout-composition.ts, workers/workflow/src/clamd.ts, workers/workflow/src/connector-composition.ts, workers/workflow/src/connector-worker.ts, workers/workflow/src/diagnostics-export.ts, workers/workflow/src/dispatcher.ts, workers/workflow/src/egress-gateway.ts, workers/workflow/src/federation-worker.ts, workers/workflow/src/isolation-report.ts, workers/workflow/src/knowledge-worker.ts, workers/workflow/src/ledger-backlog.ts, workers/workflow/src/live-suite-check.ts, workers/workflow/src/mail/config.ts, workers/workflow/src/main.ts, workers/workflow/src/marketplace-operator.ts, workers/workflow/src/migrate.ts, workers/workflow/src/ops-catalog.ts, workers/workflow/src/ops-desk.ts, workers/workflow/src/ops-erase.ts, workers/workflow/src/reapply-ledger.ts, workers/workflow/src/redrive.ts, workers/workflow/src/restore-reconcile.ts, workers/workflow/src/sandbox-runner.ts, workers/workflow/src/sandbox-worker.ts, workers/workflow/src/setup-token.ts, workers/workflow/src/worker-limits.ts, infrastructure/scripts/build-release.mjs, infrastructure/scripts/bundle-rehearsal.mjs, infrastructure/scripts/demo-seed.mjs, infrastructure/scripts/generate-install-secrets.mjs, infrastructure/scripts/parity-gate.mjs, infrastructure/scripts/proxy-preflight.mjs, infrastructure/scripts/release-signing.mjs, infrastructure/scripts/upgrade-gate.mjs, tests/helpers/forms.ts, tests/helpers/stack.ts, workers/workflow/src/webhook-sender.ts, packages/application/src/outgoing-webhook-pass.ts, packages/application/src/digests.ts]
tests: []
---

# Configuration reference

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

This lists every setting the code reads, which was found by searching for `process.env` and `readSecret` in the code, and for variables in the Compose files and the scripts. A setting that the code reads and `compose.yaml` does not pass is marked **Not passed**. Putting one of those in your settings file does nothing on its own.

## How a setting reaches the code

**Your settings file.** Compose fills in `${NAME:-default}` in `compose.yaml` from `.local/ensemus.env`, as [Installing with Docker Compose](install-compose.md) sets up. A variable in your shell overrides the file.

**Secrets.** The code reads a secret from `NAME_FILE`, which is the path of a mounted file, or from `NAME`. The file wins. `compose.yaml` uses only the file form. Avoid the plain form, because anyone who can inspect the container can read it. A setting that is not in `compose.yaml` does not reach the container, whatever is in your settings file. It needs an override file, as [Connecting an identity provider](identity-providers.md) shows.

**Changing a setting.** Recreate what reads it. Setting it in the file does nothing to a running container:

```sh
compose up -d --wait --wait-timeout 300
```

## Settings you choose

These are the ones you are expected to set. None is a secret.

| Setting | Read by | Required | Default in `compose.yaml` | What it does |
|---|---|---|---|---|
| `ENSEMUS_MODE` | `web`, `worker`, `agent-worker`, `connector-worker`, `sandbox-worker`, `ops.js tenant provision` | **Yes.** The code has no default, so outside Compose it must be set | `sovereign` | `cloud`, `byom` or `sovereign`. Any other value is a `ConfigError` |
| `ENSEMUS_PUBLIC_URL` | `web`, `worker`, `connector-worker`, `mail-worker`, `alert-worker`, `ops.js tenant provision` | **Yes**, in the same way | `https://localhost:8443` | The address people use. It has to be a URL with no slash at the end. Sign-in trusts this origin and no other, and it decides whether cookies are marked `Secure` |
| `ENSEMUS_ALLOW_SIGNUP` | `web` | No | `false` | `true` lets anyone who can reach this deployment create an account and an organization of their own. Joining yours still takes an invitation |
| `ENSEMUS_FRONT_PAGE` | `web` | No | `website` | What someone who is not signed in sees at the first address. `sign-in` opens the sign-in form there, which suits a company that runs Ensemus for itself. The other public pages stay where they are |
| `ENSEMUS_PUBLIC_CONTACT_EMAIL` | `web` | No | Empty | An address shown to anyone on the Contact page. Empty, the page offers none |
| `ENSEMUS_SECURITY_CONTACT_EMAIL` | `web` | No | Empty | An address shown to anyone on the Security page, for someone who cannot sign in. Empty, the page says none has been published |
| `ENSEMUS_HOSTNAME` | `proxy` | For anything but `localhost` | `localhost` | The one name the proxy answers to. The name alone, with no scheme or port. It has to match `ENSEMUS_PUBLIC_URL`. Any other name fails at the TLS handshake |
| `ENSEMUS_BIND_ADDRESS` | Compose | No | `127.0.0.1` | The host address the proxy's port is published on. The default reaches nothing beyond this host |
| `ENSEMUS_HTTPS_PORT` | Compose | No | `8443` | The host port for HTTPS |
| `ENSEMUS_TRUSTED_PROXIES` | `proxy` | Only with a proxy of yours in front | Empty | Who may state a client's address. See below |
| `ENSEMUS_NETWORK_PREFIX` | Compose | No | `172.30` | The first two parts of every internal address. Set it before the first start, because changing it later recreates the networks |

### `ENSEMUS_TRUSTED_PROXIES`

It takes addresses or CIDR ranges, separated by spaces. Sign-in allows 10 attempts a minute for each client address, and sign-up allows 5, so this decides who shares an allowance.

- **People connect directly to this proxy:** leave it empty. Whatever `X-Forwarded-For` a client sends is overwritten with the address of its connection.
- **A proxy of yours is in front, and this is empty:** everyone appears to come from your proxy. Ten wrong passwords from anyone then refuse sign-in for everyone for up to a minute. Nothing stops this. `web` logs `proxy.client_addresses_look_shared` when 5 or more signed-in people have all come from one private address within 10 minutes, at most once an hour.
- **A proxy of yours is in front, and this names it:** a connection from a listed address has its `X-Forwarded-For` read from the right, passing over listed addresses. Anything else is treated as a direct client.

If you set it:

- Your proxy must add the address it received the connection from to the right of `X-Forwarded-For`, or replace the header with that address. A proxy that passes on the client's own header lets every client choose its address.
- List only proxies you run, and let only them reach the published port. A wide range trusts everyone on that range.
- List the address this proxy sees, which may not be your proxy's own. Through a port published on the same host, it is normally Docker's gateway on the `edge` network. While your proxy is carrying traffic, the foreign address on port 443 in `compose exec proxy netstat -tn` is the one to list.
- Send `ENSEMUS_HOSTNAME` from your proxy as both the TLS server name and the `Host` header, and have it set `X-Forwarded-Host` and `X-Forwarded-Proto` to the public values.

A value the proxy cannot read stops it from starting. `node infrastructure/scripts/check-proxy.mjs` checks this proxy's behaviour in containers. It cannot check yours. `node infrastructure/scripts/proxy-preflight.mjs .local/ensemus.env` reads your settings file and warns about a public name with no proxy listed, and about a list that trusts too much. It only warns, and exits 0 whatever it finds, or 1 if it cannot read the file.

## Secrets

Each is a file under `.local/secrets`, mounted at `/run/secrets`, unless the last column says otherwise. [Secrets and key rotation](secrets.md) says how to make and change each one.

| Setting | Read by | Required | File |
|---|---|---|---|
| `DATABASE_URL_APP` | `web`, and under another login each of `worker`, `knowledge-worker`, `connector-worker`, `federation-worker`, `sandbox-worker`, `restore-reconcile`. Also the re-apply, import, license and operations commands | **Yes** | `db_app_url` for `web`. `db_worker_url` for `worker`, `federation-worker`, `sandbox-worker` and `restore-reconcile`. `db_knowledge_url` for `knowledge-worker`. `db_connector_url` for `connector-worker`. `worker`, `knowledge-worker` and `connector-worker` check which role they logged in as, and stop on the wrong one |
| `DATABASE_URL_AGENT` | `agent-worker`, `restore-reconcile` | **Yes** | `db_agent_url` |
| `DATABASE_URL_AUTH` | `web`, `auth-restore` | **Yes** | `db_auth_url` |
| `DATABASE_URL_DISPATCHER` | `dispatcher`, `restore-reconcile`, `isolation-report`, and the redrive, backlog and diagnostics commands | **Yes** | `db_dispatcher_url` |
| `DATABASE_URL_MIGRATOR` | `migrate`, `isolation-report`, `residency-profile`, and the setup code, identity, global stop and authentication restore commands | **Yes** | `db_migrator_url` |
| `DATABASE_URL_SECRETS` | `agent-worker`, `connector-worker`. `compose.yaml` also gives it to `worker`, whose code does not read it | **Yes** | `db_secrets_url` |
| `DATABASE_URL_MAILER` | `mail-worker`, `alert-worker` | With those profiles | `db_mailer_url` |
| `DATABASE_URL_FEDERATION` | `federation-worker` | With the `federation` profile | `db_federation_url` |
| `AUTH_SECRET` | `web`, `auth-restore` | **Yes** | `auth_secret` |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | `web`, at start, in `start.mjs` | **Yes.** `web` refuses to start without it | `next_server_actions_key` |
| `TEMPORAL_CODEC_KEY` | `dispatcher`, `worker`, `agent-worker`, `knowledge-worker`, `connector-worker`, `federation-worker`, `sandbox-worker`, `ops.js erase run` | **Yes.** It has to decode to 32 bytes | `temporal_codec_key` |
| `OBJECT_STORAGE_ACCESS_KEY` | `web`, `migrate`, `worker`, `agent-worker`, `knowledge-worker`, `federation-worker`, `restore-reconcile`, `isolation-report`, `sandbox-worker`, the re-apply and import commands, `ops.js erase run` and `marketplace-operator.js` | **Yes** | `objects_access_key`. `sandbox-worker` gets `sandbox_objects_access_key` instead |
| `OBJECT_STORAGE_SECRET_KEY` | The same | **Yes** | `objects_secret_key`. `sandbox-worker` gets `sandbox_objects_secret_key` instead |
| `OBJECT_STORAGE_LEDGER_ACCESS_KEY` | `dispatcher`, the diagnostics command | **Yes** | `objects_ledger_access_key` |
| `OBJECT_STORAGE_LEDGER_SECRET_KEY` | The same | **Yes** | `objects_ledger_secret_key` |
| `SECRET_SEALING_PUBLIC_KEY` | `web`, when someone submits a credential or adds a webhook to another system, and at its first request if `ENSEMUS_MAIL_ENABLED` is `true`. Also `ops.js tenant provision` with mail on | With connections, model keys or mail | `sealing_public_key.pem` |
| `SECRET_SEALING_PRIVATE_KEY` | `agent-worker`, `connector-worker`, `mail-worker`, and `worker` when `ENSEMUS_OUTGOING_WEBHOOKS` is `on`. Also `ops.js sealing` | **Yes** | `sealing_private_key.pem` |
| `SECRET_SEALING_PREVIOUS_PRIVATE_KEY` | The same | Only while you change the sealing key. It opens what the old key sealed, and never seals | None. `compose.sealing-rotation.yaml` mounts `sealing_previous_private_key.pem`. See [Secrets](secrets.md) |
| `ENSEMUS_EVALUATION_SIGNING_KEY` | `agent-worker` | **Yes** | `evaluation_signing_key.pem` |
| `ENSEMUS_MAIL_PASSWORD` | `mail-worker` | With the `mail` profile | `mail_relay_password` |
| `ENSEMUS_TELEGRAM_BOT_TOKEN` | `alert-worker` | With the `alerts` profile | `telegram_bot_token`. A file holding `off` turns Telegram off |
| `ENSEMUS_SPEECH_KEY` | `alert-worker` | With `compose.speech.yaml` | `speech_key` |
| `ENSEMUS_WEB_PUSH_PRIVATE_KEY` | `alert-worker` | With the `alerts` profile | `web_push_private_key`. A file holding `off` turns browser push off |
| `SANDBOX_RUNNER_TOKEN` | `sandbox-worker`, and the sandbox runner outside Compose | With `compose.sandbox.yaml` | `sandbox_runner_token` |
| `ENSEMUS_OAUTH_GOOGLE_CLIENT_SECRET`, `ENSEMUS_OAUTH_MICROSOFT_CLIENT_SECRET` | `connector-worker` | With that provider's client ID | You mount it with an override, and give the path in the `_FILE` setting |
| `ENSEMUS_PADDLE_API_KEY` | `connector-worker` | If `paddle` is a checkout provider | The same |
| `ENSEMUS_OIDC_CLIENT_ID` | `web`, only if a discovery URL is set | With OIDC | A setting, not a file. It is not secret |
| `ENSEMUS_OIDC_CLIENT_SECRET` | The same | With OIDC | None. `compose.sign-in.yaml` mounts `oidc_client_secret` |
| `DATABASE_URL_OPERATOR`, `DATABASE_URL_SUPPORT`, `DATABASE_URL_ERASER` | The `ops.js` commands | For those commands | Not in `compose.yaml`. See "Settings for operator commands" |
| `DATABASE_URL_MARKETPLACE` | `marketplace-operator.js` | For that command | Not in `compose.yaml`. The same |

`ENSEMUS_OIDC_DISCOVERY_URL` and `ENSEMUS_OIDC_NAME` are not secrets. `web` reads both, and both are empty until you set them. With no discovery address this sign-in is off and has no button. The name is what the button says after `Continue with`, up to 60 characters, and an empty one says `your company account`. See [Connecting an identity provider](identity-providers.md).

These secret files are read by the containers themselves, not through the code's settings:

| File | Read by | What it is |
|---|---|---|
| `db_superuser_password` | `postgres`, on an empty data folder, through `POSTGRES_PASSWORD_FILE`. `provision-roles` and `provision-federation` log in with it each time they run, and so do `pg-backup` and `pg-drill` | The `postgres` superuser's password |
| `db_migrator_password`, `db_app_password`, `db_auth_password`, `db_dispatcher_password`, `db_secrets_password` | `postgres`, on an empty data folder | The passwords those roles are created with. Each has to match the password in the `_url` file |
| `db_agent_password`, `db_worker_password`, `db_connector_password`, `db_knowledge_password`, `db_mailer_password` | `provision-roles`, on every `up`, which sets the role's password to what the file holds. `postgres` also reads all but the mailer's on an empty data folder | The same |
| `db_federation_password` | `provision-federation`, on every `up` with the `federation` profile | The same |
| `db_temporal_password` | `postgres` on an empty data folder, `temporal`, `temporal-schema` | Temporal's database password |
| `objects_identity.json` | `objects`, through `-s3.config` | Who may use the store, and what each identity may do |
| `objects_backup_access_key`, `objects_backup_secret_key` | `pg-backup-offsite`, in `compose.backup.yaml` | The backup bucket's own identity |
| `evaluation_public_key` | `web`, through `ENSEMUS_EVALUATION_WORKER_PUBLIC_KEY_FILE` | The public half of the key that signs assistant checks |
| `license_trust_root` | `web`, `worker`, in the Sovereign bundle, through `ENSEMUS_LICENSE_TRUST_ROOT_FILE` | Public keys only. The file is the one `ENSEMUS_LICENSE_TRUST_ROOT_PATH` names |

## Settings `compose.yaml` fixes

These are set to a value in the file, with no variable. You can only change them with an override file, and you should not need to. The code has a default for most of them, and those defaults matter only outside Compose.

| Setting | Read by | Value | Note |
|---|---|---|---|
| `OBJECT_STORAGE_ENDPOINT` | Everything that has a store key | Port 8333 on `objects`, over plain HTTP on an internal network | The code's default is the same |
| `TEMPORAL_ADDRESS` | `dispatcher`, and every worker that polls Temporal. Not `mail-worker` or `alert-worker`, which do not use it | `temporal:7233` | The code's default is the same. `web` never has it |
| `ENSEMUS_EVALUATION_WORKER_PUBLIC_KEY_FILE` | `web` | The mounted `evaluation_public_key` | `web` stops at start if the file is missing or empty |
| `ENSEMUS_EVALUATION_SIGNING_KEY_ID` | `agent-worker` | `ensemus-worker` | The name in front of the key in `evaluation_public_key` has to match |
| `ENSEMUS_EGRESS_GATEWAY` | `connector-worker` | `egress-gateway:2525` | The code's default is the same |
| `ENSEMUS_EGRESS_GOOGLE_API`, `ENSEMUS_EGRESS_GOOGLE_OAUTH`, `ENSEMUS_EGRESS_GOOGLE_GMAIL`, `ENSEMUS_EGRESS_GOOGLE_DOCS`, `ENSEMUS_EGRESS_GOOGLE_SHEETS`, `ENSEMUS_EGRESS_MS_GRAPH`, `ENSEMUS_EGRESS_MS_LOGIN`, `ENSEMUS_EGRESS_PADDLE` | `connector-worker` | Each one's own gateway, on port 2525 | The gateway answers only while its profile runs |
| `ENSEMUS_MAIL_GATEWAY` | `mail-worker` | `mail-gateway:2525` | |
| `ENSEMUS_ALERT_ROUTES` | `alert-worker` | The four alert gateways | The code also takes `direct`, which is for development |

Two settings look fixed and are not. Choose them before the first start, because neither moves what is already stored:

| Setting | Read by | Default in `compose.yaml` | Note |
|---|---|---|---|
| `OBJECT_STORAGE_BUCKET` | Everything that has a store key | `ensemus` | `generate-install-secrets.mjs` reads it from your shell, not from the settings file, and writes the ledger identity's scope in `objects_identity.json` for that bucket. The two have to change together |
| `TEMPORAL_NAMESPACE` | `dispatcher`, every worker that polls Temporal, `restore-reconcile`, `isolation-report`, `temporal-namespace` | `default` | Letters, digits, `_` and `-`. `setup-namespace.sh` creates it |

## Settings the images set

Leave these alone. They are part of the image.

| Setting | Where | Value | Why |
|---|---|---|---|
| `NODE_ENV` | Both images | `production` | |
| `NEXT_TELEMETRY_DISABLED` | `web` image | `1` | No outbound telemetry from the framework |
| `HOSTNAME`, `PORT` | `web` image | `0.0.0.0`, `3000` | Where the server listens, for the proxy to reach it |
| `NEXT_RUNTIME` | Set by the framework | | The code reads it, and you never set it |

`ENSEMUS_RELEASE` is both a build setting and a running one. `apps/web/next.config.ts` and `Dockerfile.web` use it as the deployment ID, and `build-release.mjs` puts it in the manifest. `compose.yaml` does not pass it to the build, so a `compose build` uses `local`. To set it, use `compose build --build-arg ENSEMUS_RELEASE=<your release name>`. The running value is under "Settings for telemetry and release names".

## Settings for the third-party services

These are set by `compose.yaml` and its scripts, for the images that read them. Changing one can break the stack or its promises.

| Setting | Service | Note |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD_FILE` | `postgres` | Used only on an empty data folder |
| `DB`, `DB_PORT`, `POSTGRES_SEEDS`, `POSTGRES_USER`, `POSTGRES_PWD` | `temporal` | `temporal-start.sh` sets `POSTGRES_PWD` from the mounted secret |
| `GOMEMLIMIT` | `temporal` | Set from `ENSEMUS_TEMPORAL_GO_MEMORY_LIMIT`, below |
| `BIND_ON_IP` | `temporal` | `0.0.0.0`, because it is on several networks |
| `TEMPORAL_BROADCAST_ADDRESS` | `temporal` | Its fixed address on the `temporal` network, so a restart announces the same one |
| `TEMPORAL_VERSION_CHECK_DISABLED` | `temporal` | **Keep this.** With `dynamicconfig.yaml`, it stops the server calling out to check for new versions |
| `SQL_PASSWORD` | `temporal-schema` | `setup-schema.sh` sets it from the mounted secret |
| `TEMPORAL_ADDRESS` | `temporal-namespace` | `setup-namespace.sh` sets a `passthrough:///` address, which avoids a DNS lookup that hangs on an isolated network |
| `CLAMAV_NO_FRESHCLAMD`, `CLAMAV_NO_MILTERD`, `CLAMD_STARTUP_TIMEOUT` | `clamav`, in `compose.malware-scan.yaml` | `false`, `true` and `1800` in the file |
| `ENSEMUS_FEDERATION_DB_PASSWORD` | `provision-federation` | `provision-federation.sh` sets it from the mounted secret |

These you may set in your settings file:

| Setting | Service | Default in `compose.yaml` | What it does |
|---|---|---|---|
| `ENSEMUS_TEMPORAL_RETENTION` | `temporal-namespace` | `72h` | How long Temporal keeps a closed run's history. Whole hours of at least 24, written `<n>h`. The job applies it to a namespace that already exists too, each time it runs. Anything else makes the job exit 1, and the services that wait for it do not start |
| `ENSEMUS_TEMPORAL_MEMORY_LIMIT` | `temporal` | `1024M` | The container's memory limit |
| `ENSEMUS_TEMPORAL_GO_MEMORY_LIMIT` | `temporal` | `512MiB` | The memory target of the Go runtime inside it. Keep it below the limit |
| `ENSEMUS_WEB_IMAGE` | `web` | `ensemus/web:local` | The image name and tag `web` runs |
| `ENSEMUS_WORKER_IMAGE` | Every service built from the worker image | `ensemus/worker:local` | The same for the workers, gateways and one-shot jobs |

## Settings for tenancy and residency

`compose.yaml` passes the first four to `web` and to `migrate`, which writes them to the database. `migrate` does that only when at least one of them is set, and logs `deployment_profile.applied`.

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_TENANCY_TIER` | `web`, `migrate`, `federation-worker` | `shared` | `shared` or `dedicated` |
| `ENSEMUS_DEDICATED_ORGANIZATION_ID` | `web`, `migrate` | None | The one organization this deployment serves, as a UUID. Required with `dedicated`, and refused without it |
| `ENSEMUS_HOME_REGION` | `web`, `migrate` | None | A lower-case name of 2 to 32 letters, digits and hyphens |
| `ENSEMUS_CROSS_ORG_ENABLED` | `web`, `migrate`, `federation-worker` | `false` | Collaboration between organizations. Refused with `dedicated`. It also needs the `federation` profile, or nothing is delivered |
| `ENSEMUS_RESIDENCY_POLICY_FILE` | `web`, `worker`, `agent-worker` | None. **Not passed** by `compose.yaml` | A JSON file of your declarations about storage, backups, support, embeddings, inference and telemetry. `compose.residency.yaml` sets it |
| `ENSEMUS_RESIDENCY_POLICY_HOST_FILE` | `compose.residency.yaml` | None. Required there | Where that file is on the host |

`compose.residency.yaml` also makes `ENSEMUS_HOME_REGION` required. It gives the first four settings to `worker` and `agent-worker` too. It adds the one-shot `residency-profile`, which writes the same values to the database as `migrate` does.

## Settings for the connector worker

`connector-worker` and `egress-gateway` are in `compose.yaml`, under the `connectors` profile, and are off until you start it. See [The connector worker](connector-worker.md).

| Setting | Read by | Required | Default | What it does |
|---|---|---|---|---|
| `ENSEMUS_CONNECTORS_ENABLED` | `web` | No | `false` | Lets `web` create connections and answer the webhook route. Off, the webhook address answers as if it does not exist. Leave it off unless the worker is running |
| `ENSEMUS_EGRESS_TARGET` | `egress-gateway`. Every other gateway reads the same name inside its own container, filled from its own setting below | With the profile | None | One `host:port`, and the only place that gateway forwards to. It refuses to start without a valid value |
| `ENSEMUS_EGRESS_IDLE_SECONDS` | Every gateway | No | `120` in the code, and `900` in `compose.models.yaml`. **Not passed** by `compose.yaml` | How long a connection may carry nothing before the gateway closes it. From 1 to 3600 |
| `ENSEMUS_SMTP_TLS` | `connector-worker` | No | `required` | Anything but `none` requires TLS, and a relay that does not offer it is refused. Use `none` only for a relay on a trusted site network |
| `ENSEMUS_SMTP_MESSAGE_ID_DOMAIN` | `connector-worker` | No | `ensemus.invalid` | The domain in each Message-ID, which is what someone searches a relay's log for |
| `ENSEMUS_MAIL_ID_DOMAIN` | `connector-worker` | No | The host in `ENSEMUS_PUBLIC_URL` | The same for mail sent through Google or Microsoft. A value that is not a domain stops the worker |
| `ENSEMUS_CONNECTOR_ACTIVITY_SLOTS` | `connector-worker` | No | `8` | How many steps it runs at once, from 1 to 32. It opens two more database connections than this. Anything else stops the worker |
| `COMPOSE_PROFILES` | Compose | No | Empty | The optional services to start, separated by commas. `connectors` starts these two. Use it on every command, because a command without it does not see them |

### Google and Microsoft

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_GOOGLE_CLIENT_ID`, `ENSEMUS_MICROSOFT_CLIENT_ID` | `web`. `compose.yaml` also hands them to `connector-worker` as `ENSEMUS_OAUTH_GOOGLE_CLIENT_ID` and `ENSEMUS_OAUTH_MICROSOFT_CLIENT_ID` | Empty | Your OAuth application's public ID. With none, `web` does not offer that provider's sign-in for connections |
| `ENSEMUS_OAUTH_GOOGLE_CLIENT_SECRET_FILE`, `ENSEMUS_OAUTH_MICROSOFT_CLIENT_SECRET_FILE` | `connector-worker` | Empty | The path of the client secret **inside the container**. `compose.yaml` passes the path and mounts no file, so it needs an override that mounts one. A client ID with no secret stops the worker |
| `ENSEMUS_EGRESS_GOOGLE_API_TARGET`, `ENSEMUS_EGRESS_GOOGLE_OAUTH_TARGET`, `ENSEMUS_EGRESS_GOOGLE_GMAIL_TARGET`, `ENSEMUS_EGRESS_GOOGLE_DOCS_TARGET`, `ENSEMUS_EGRESS_GOOGLE_SHEETS_TARGET` | One gateway each, with the `suite-google` profile | Empty | That gateway's one `host:port` |
| `ENSEMUS_EGRESS_MS_GRAPH_TARGET`, `ENSEMUS_EGRESS_MS_LOGIN_TARGET` | One gateway each, with the `suite-microsoft` profile | Empty | The same |

### Business adapters and MCP

The gateways are in `compose.business.yaml`. The code refuses these routes with `ENSEMUS_MODE=cloud`.

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_EGRESS_GATEWAY_CRM`, `ENSEMUS_EGRESS_GATEWAY_TICKETING`, `ENSEMUS_EGRESS_GATEWAY_ACCOUNTING`, `ENSEMUS_EGRESS_GATEWAY_MEETING_NOTES`, `ENSEMUS_EGRESS_GATEWAY_MCP` | `web`, `connector-worker` | Empty | The gateway for that kind, as `host:port`. Empty means the kind is not offered |
| `ENSEMUS_CRM_ADAPTER_TARGET`, `ENSEMUS_TICKETING_ADAPTER_TARGET`, `ENSEMUS_ACCOUNTING_ADAPTER_TARGET`, `ENSEMUS_MEETING_NOTES_ADAPTER_TARGET`, `ENSEMUS_MCP_SERVER_TARGET` | That kind's gateway, with the matching `business-*` profile | Empty | The one `host:port` it forwards to |
| `ENSEMUS_MCP_TLS_NAME` | `connector-worker` | Empty | The name on the MCP server's certificate. Required with the MCP route |
| `ENSEMUS_BUSINESS_TLS` | `connector-worker` | `required` | Use `none` only on a trusted site network |
| `ENSEMUS_BUSINESS_CA_PEM` | `connector-worker` | Empty | A site certificate authority, as public PEM text |

## Settings for email and alerts

`mail-worker` runs with the `mail` profile, and `alert-worker` with the `alerts` profile. Both are off until you start them.

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_MAIL_ENABLED` | `web` | `false` | Lets `web` queue email, such as invitations and password resets. Leave it off unless `mail-worker` runs |
| `ENSEMUS_MAIL_RELAY_TARGET` | `mail-gateway` | Empty | Your relay, as one `host:port`. The gateway refuses to start without it |
| `ENSEMUS_MAIL_TLS` | `mail-worker` | `required` | `required` or `none`. Anything else stops the worker |
| `ENSEMUS_MAIL_TLS_SERVER_NAME` | `mail-worker` | Empty | The name on the relay's certificate. Required unless TLS is `none` |
| `ENSEMUS_MAIL_CA_FILE` | `mail-worker` | None | A site certificate authority for the relay, as a mounted PEM file. It replaces the public ones. `compose.mail-ca.yaml` mounts it and sets this |
| `ENSEMUS_MAIL_CA_HOST_FILE` | `compose.mail-ca.yaml` | None. Required there | Where that file is on the host |
| `ENSEMUS_MAIL_FROM_ADDRESS` | `mail-worker` | Empty | The address mail comes from. Required |
| `ENSEMUS_MAIL_FROM_NAME` | `mail-worker` | `Ensemus` | The name beside it |
| `ENSEMUS_MAIL_USERNAME` | `mail-worker` | The from address | The login at the relay |
| `ENSEMUS_MAIL_MESSAGE_ID_DOMAIN` | `mail-worker` | The host in `ENSEMUS_PUBLIC_URL` | The domain in each Message-ID |
| `ENSEMUS_MAIL_PASSWORD_FILE` | Compose | `.local/secrets/mail_relay_password` | **On the host**, the file to mount as the relay password. Inside `mail-worker` the same name is set to the mounted path |
| `ENSEMUS_TELEGRAM_BOT_USERNAME` | `web` | Empty | The bot people open to link Telegram. With none, the choice is not offered |
| `ENSEMUS_SPEECH_URL`, `ENSEMUS_SPEECH_MODEL` | `alert-worker` | None. Set with `compose.speech.yaml` | The speech service that turns Telegram voice messages into words: its full `https` address, and the model it should use. It has to take a sound file as a form and answer with JSON holding `text` |
| `ENSEMUS_SPEECH_HOST`, `ENSEMUS_EGRESS_SPEECH_TARGET` | Compose, with `compose.speech.yaml` | None. Both are required | The host name in that address, and the gateway's one `host:port` |
| `ENSEMUS_SPEECH_KEY_SECRET_FILE` | Compose, with `compose.speech.yaml` | `.local/secrets/speech_key` | The host file holding the service's key |
| `ENSEMUS_WEB_PUSH_PUBLIC_KEY` | `web`, `alert-worker` | Empty | The public half of the browser push key |
| `ENSEMUS_WEB_PUSH_SUBJECT` | `alert-worker` | Empty | A `mailto:` or `https:` contact the push services can use. Browser push needs this, the public key and the private key together |
| `ENSEMUS_TELEGRAM_BOT_TOKEN_SECRET_FILE`, `ENSEMUS_WEB_PUSH_PRIVATE_KEY_SECRET_FILE` | Compose | `telegram_bot_token` and `web_push_private_key` in `.local/secrets` | The host files to mount. Both files have to exist. Put `off` in the one you do not use |
| `ENSEMUS_EGRESS_TELEGRAM_TARGET`, `ENSEMUS_EGRESS_PUSH_FCM_TARGET`, `ENSEMUS_EGRESS_PUSH_APPLE_TARGET`, `ENSEMUS_EGRESS_PUSH_MOZILLA_TARGET` | One gateway each, with the `alerts` profile | Empty | That gateway's one `host:port` |

`alert-worker` stops if neither Telegram nor browser push is set up.

## Settings for models and assistants

`agent-worker` and `knowledge-worker` start with the base stack. The gateways for models are in `compose.models.yaml`, with one profile each. See [Local models](local-models.md).

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_PRIVATE_MODEL_ENDPOINTS` | `web`, `agent-worker` | Empty | A comma-separated list of origins that may be private or plain HTTP. Tenants cannot set it |
| `ENSEMUS_MODEL_CREDENTIALS_REVIEWED` | `web`, `agent-worker` | Empty | A review reference. With none, a key for a hosted model provider cannot be stored. This is the interlock for the outside review. Do not set it until that review has happened |
| `ENSEMUS_EGRESS_OPENAI_TARGET`, `ENSEMUS_EGRESS_ANTHROPIC_TARGET`, `ENSEMUS_EGRESS_GEMINI_TARGET`, `ENSEMUS_EGRESS_AZURE_OPENAI_TARGET`, `ENSEMUS_EGRESS_BEDROCK_TARGET`, `ENSEMUS_EGRESS_COHERE_TARGET`, `ENSEMUS_EGRESS_VOYAGE_TARGET`, `ENSEMUS_EGRESS_OPENAI_COMPATIBLE_TARGET` | `web`, `agent-worker`, and that provider's gateway | Empty | The one `host:port` that provider is reached at. Empty means no route to it. The Azure, Bedrock and compatible ones have to use port 443. A value that cannot be read stops `web` and `agent-worker` |
| `ENSEMUS_LOCAL_MODEL_TARGET` | The `local-model` gateway, with the `model-local` profile | Empty | A model server of your own. Workers reach it as the host `model.internal` on port 2525, over plain HTTP, and that origin has to be in `ENSEMUS_PRIVATE_MODEL_ENDPOINTS` |
| `ENSEMUS_EVALUATION_PUBLIC_KEYS` | `web` | Empty | Other keys whose signed checks you accept, as `key-id:public-key` separated by commas. This deployment's own `agent-worker` is trusted without being listed |
| `ENSEMUS_EVALUATION_PUBLIC_KEYS_FILE` | `web` | None. **Not passed** | The same list from a file. It wins over the one above |
| `ENSEMUS_EVALUATION_REPORT_MAX_AGE_HOURS` | `web` | `168` | How old a signed check may be when an assistant is published. From 1 to 8784 |
| `ENSEMUS_AGENT_CONTEXT_MAX_CHARS`, `ENSEMUS_AGENT_ARTIFACT_MAX_BYTES` | `agent-worker` | `1048576` each | The most text one step may be given, and the largest file it may read |
| `ENSEMUS_SECRET_CANARIES_FILE` | `agent-worker`, `knowledge-worker` | None | A JSON list of made-up marker values. They must not appear in what is sent to a model, and a document that holds one is stopped. `compose.secret-canaries.yaml` mounts it and sets this |
| `ENSEMUS_SECRET_CANARIES_HOST_FILE` | `compose.secret-canaries.yaml` | None. Required there | Where that file is on the host |
| `ENSEMUS_CLAMD_ADDRESS` | `knowledge-worker`, `federation-worker` | None. **Not passed** by `compose.yaml` | The malware scanner, as `host:port`. `compose.malware-scan.yaml` sets it to its own `clamav` |
| `ENSEMUS_KNOWLEDGE_SCAN_POLICY` | The same | `required` when a scanner is set. **Not passed** by `compose.yaml` | `required` or `optional`. `required` with no scanner stops the worker |

With no scanner, files are not scanned. `compose.malware-scan.yaml` puts its `scanning` network on `172.30.8.0/24`, which is also the `mail` network in `compose.yaml`. Docker refuses two networks with the same range, and PostgreSQL always joins `mail`. Before you use that file, give `scanning` another range in an override, and set `ENSEMUS_CLAMD_ADDRESS` to match.

## Settings for webhooks to other systems

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_OUTGOING_WEBHOOKS` | `worker` | `off` | Only the exact value `on` lets Ensemus send events to the addresses an organization has added |

While it is off, people can still add an address, and its events are stored and wait. They are sent once you turn it on. See [outbound traffic](outbound-traffic.md) before you do.

## Settings for skills, the marketplace and the sandbox

Each feature needs its setting on and the organization's entitlement as well.

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_SKILL_CATALOG_ENABLED` | `web`, `sandbox-worker` | `false` | The skill catalog, and new publisher trust. Existing trust stays readable, and can be revoked, when it is off |
| `ENSEMUS_MARKETPLACE_ENABLED` | `web`, `worker`, `sandbox-worker` | `false` | Listings and installs |
| `ENSEMUS_MARKETPLACE_REVIEW_KEYS` | `worker`, `marketplace-operator.js` | Empty | The public keys whose signature makes a listing installable: 32-byte keys in base64, separated by commas. Empty means nothing can be installed |
| `ENSEMUS_SANDBOX_ENABLED` | `web`, `worker`, `sandbox-worker` | `false` | Running a skill's code. It needs `compose.sandbox.yaml` and a runner you provide |
| `ENSEMUS_SANDBOX_RUNNER_PORT` | `compose.sandbox.yaml`, the runner | `8080` | The runner's port. It has to be the same in both places |
| `ENSEMUS_SANDBOX_RUNNER_URL` | `sandbox-worker` | `http://127.0.0.1:8080` in the code | `compose.sandbox.yaml` sets it to the first address of its `sandbox-link` network. Only a private IPv4 address is accepted |
| `ENSEMUS_SANDBOX_MAX_CONCURRENT_PER_TENANT` | `sandbox-worker` | `2` | Jobs at once for one organization |
| `ENSEMUS_SANDBOX_PROBE_MAX_AGE_MS` | `sandbox-worker` | `300000` | How old the runner's last self-check may be. At least 1000 |
| `ENSEMUS_SANDBOX_MAX_WALL_MS`, `ENSEMUS_SANDBOX_MAX_CPU_MS`, `ENSEMUS_SANDBOX_MAX_MEMORY_MB`, `ENSEMUS_SANDBOX_MAX_TMPFS_MB`, `ENSEMUS_SANDBOX_MAX_OUTPUT_KB`, `ENSEMUS_SANDBOX_MAX_PIDS` | `web`, `worker`, `sandbox-worker`, the runner | `30000`, `20000`, `256`, `64`, `1024`, `32` | The most one job may ask for. The Compose files pass them to `sandbox-worker` only. If you change one, set it in an override for `web` and `worker` and on the runner too |
| `ENSEMUS_SANDBOX_RUNNER_TOKEN_HOST_FILE`, `ENSEMUS_SANDBOX_OBJECTS_ACCESS_KEY_HOST_FILE`, `ENSEMUS_SANDBOX_OBJECTS_SECRET_KEY_HOST_FILE` | `compose.sandbox.yaml` | `sandbox_runner_token`, `sandbox_objects_access_key` and `sandbox_objects_secret_key` in `.local/secrets` | The host files to mount |

The runner, `dist/sandbox-runner.js`, is a process you run outside Compose. Only it reads these:

| Setting | Default | What it does |
|---|---|---|
| `ENSEMUS_SANDBOX_RUNTIME_BINARY` | None | The container runtime. With none, the runner refuses every job |
| `ENSEMUS_SANDBOX_STATE_DIR` | `/run/sandbox-state` | The runtime's state |
| `ENSEMUS_SANDBOX_ROOTFS` | `/opt/sandbox/rootfs` | The read-only filesystem a job sees |
| `ENSEMUS_SANDBOX_WORK_ROOT` | `/run/sandbox-jobs` | Where each job's files go |
| `ENSEMUS_SANDBOX_RUNNER_BIND_HOST` | `127.0.0.1` | Where it listens. Only a private IPv4 address is accepted |
| `ENSEMUS_SANDBOX_MAX_CONCURRENT_JOBS` | `2` | Jobs at once |

## Settings for billing and support access

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_BILLING_ENABLED` | `web`, `worker`, `agent-worker`, `connector-worker`, `sandbox-worker` | `false` | Refused with `ENSEMUS_MODE=sovereign` |
| `ENSEMUS_BILLING_ORGANIZATION_ID` | `worker`, `connector-worker` | None. **Not passed** | A UUID |
| `ENSEMUS_BILLING_CONNECTION_ID` | `connector-worker` | None. **Not passed** | A UUID |
| `ENSEMUS_PAYMENT_PROCESSOR` | `web`, `connector-worker` | None. **Not passed** | A lower-case name |
| `ENSEMUS_PREPAID_HOLD_MICROCREDITS` | `agent-worker` | None. **Not passed** | Hosted (Cloud) model calls stay refused until this is set. It is the prepaid credit held for each call, a whole number from 1 to 1000000000000, and has to cover the costliest single call. A larger one with 13 digits lets the service start, but every call then fails. It needs `ENSEMUS_BILLING_ENABLED=true`. Do not set it before prices are published and the outside security review of migration 0867 has happened (ADR-051) |
| `ENSEMUS_BREAK_GLASS_ENABLED` | `web`, `ops.js desk` | `false`. **Not passed** | Emergency support access. See [Support access](support-access.md) |
| `ENSEMUS_BREAK_GLASS_MAX_MINUTES` | The same | None. **Not passed** | Required when the one above is `true`. There is no default length |
| `ENSEMUS_CHECKOUT_PROVIDERS` | `web`, `connector-worker` | Empty | Any of `paddle`, `payme` and `click`, separated by commas. It needs billing on, and each provider needs its own settings below. **Leave it empty for now.** Connecting a provider cannot be finished yet, and a customer's payment could not be confirmed |
| `ENSEMUS_CHECKOUT_REPLY_WAIT_MS` | `web` | `8000` | How long `web` holds a provider's callback open for an answer. From 1000 to 25000 |
| `ENSEMUS_PADDLE_ENVIRONMENT`, `ENSEMUS_PAYME_ENVIRONMENT`, `ENSEMUS_CLICK_ENVIRONMENT` | `web`, `connector-worker` | Empty | `sandbox` or `live` |
| `ENSEMUS_PADDLE_TAX_CATEGORY` | The same | Empty | Paddle's name for what is sold |
| `ENSEMUS_PAYME_MERCHANT_ID`, `ENSEMUS_CLICK_SERVICE_ID`, `ENSEMUS_CLICK_MERCHANT_ID` | The same | Empty | Your IDs at that provider |
| `ENSEMUS_PADDLE_API_KEY_FILE` | `connector-worker` | Empty | The key's path **inside the container**. `compose.yaml` mounts no file for it, so it needs an override. Naming `paddle` without it stops the worker |
| `ENSEMUS_EGRESS_PADDLE_TARGET` | `egress-paddle`, with the `checkout-paddle` profile | Empty | Its one `host:port` |

Do not set an ID to an empty value. An empty string is not a UUID, and it stops the process. See [Billing operations](billing-operations.md).

## Settings for telemetry and release names

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_OTEL_ENDPOINT` | `web`, `worker`, `dispatcher` | Empty | Your own OTLP/HTTP collector base, such as `http://127.0.0.1:4318`, with no path, credentials, query or fragment. The process adds `/v1/traces` and `/v1/metrics`. Unset, exporters stay off |
| `ENSEMUS_OTEL_SAMPLE_RATIO` | The same | `1` | From 0 to 1. Setting it with no endpoint stops the process |
| `ENSEMUS_OTEL_METRIC_INTERVAL_SECONDS` | The same | `60` | A whole number from 5 to 3600. Setting it with no endpoint stops the process |
| `ENSEMUS_RELEASE` | `web`, `isolation-report`. `worker`, `dispatcher` and the diagnostics command read it too, and `compose.yaml` does not pass it to them | `unreleased` where a name has to be recorded | The release name, up to 64 characters |
| `ENSEMUS_EXPORT_RETENTION_HOURS` | `worker` | `24` | How long an export archive stays in the store. A whole number from 1 to 8760. It is the operator's to set, and is no promise to anyone |

## Settings for Sovereign and signed licenses

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_LICENSE_TRUST_ROOT_FILE` | `web`, and the license and diagnostics commands | None. **Not passed** by `compose.yaml` | The file holding the trust root, which is public keys only. Without it, a notice appears on one page, and nothing fails to start |
| `ENSEMUS_BUNDLE_MANIFEST_FILE` | `web`, the diagnostics command | None. The same | The installed bundle's manifest, so a deployment can say which release it runs |
| `ENSEMUS_SECRETS_DIR` | `compose.sovereign.yaml`, and `generate-install-secrets.mjs --add-evaluation-key` | None. Required in the bundle | The folder that holds this site's secret files |
| `ENSEMUS_LICENSE_TRUST_ROOT_PATH` | `compose.sovereign.yaml` | None. Required in the bundle | Where the trust root file is on the host |

`compose.sovereign.yaml` sets the first two for `web` and `worker`. In the bundle, `ENSEMUS_RELEASE` also chooses the image tags, and `install-bundle.mjs` sets it. See [Installing from a bundle](offline-install.md).

## Settings for serving on a public address

`compose.public.yaml` is a separate file you add. It publishes ports 80 and 443 on the proxy, and takes a certificate from a public authority, so it makes outside requests.

| Setting | What that file does with it |
|---|---|
| `ENSEMUS_HOSTNAME` | Required. `ENSEMUS_PUBLIC_URL` becomes `https://` and this name for `web`, `worker`, `connector-worker` and `mail-worker`. The file leaves out `alert-worker`, so with the `alerts` profile set `ENSEMUS_PUBLIC_URL` to the same address yourself. Without that, links in alerts lead to `localhost` |
| `ENSEMUS_BIND_ADDRESS` | The default becomes `0.0.0.0`, which is every address of the host |
| `ENSEMUS_TRUSTED_PROXIES` | Always empty |
| `ENSEMUS_TLS_PROFILE` | Set to `ensemus_public_tls`. `proxy/Caddyfile` uses `ensemus_internal_tls` when it is unset, and `compose.yaml` does not pass it |

## Settings for scheduled database backups

These belong to `compose.backup.yaml`. With the base file alone, nothing backs up the database.

| Setting | Read by | Default | What it does |
|---|---|---|---|
| `ENSEMUS_BACKUP_ARCHIVE_TIMEOUT_SECONDS` | `postgres` | None. Required | How long a quiet database may hold a log file open before it is archived |
| `ENSEMUS_BACKUP_INTERVAL_SECONDS` | `pg-backup` | None. Required | Time between base backups. From 3600 to 2678400 |
| `ENSEMUS_BACKUP_LOCAL_KEEP` | `pg-backup` | None. Required | How many base backups stay on the host. From 1 to 365 |
| `ENSEMUS_BACKUP_SHIP_INTERVAL_SECONDS` | `pg-backup-offsite` | None. Required | Time between copies to the bucket. From 60 to 86400 |
| `ENSEMUS_BACKUP_OFFSITE` | `pg-backup` | `on` | `on` keeps archived log files until the bucket has them. `off` does not wait |
| `ENSEMUS_BACKUP_BUCKET` | `pg-backup-offsite` | `ensemus-backups` | The bucket. The generated identity reaches only the default name |
| `ENSEMUS_BACKUP_OBJECT_ENDPOINT` | `pg-backup-offsite` | Port 8333 on `objects`, over plain HTTP | Where the bucket is. The default is the stack's own store, on the same host |
| `ENSEMUS_DRILL_BACKUP_ID`, `ENSEMUS_DRILL_SOURCE`, `ENSEMUS_DRILL_TARGET_TIME` | `pg-drill` | `latest`, `local`, empty | Which backup a drill restores, from `local` or `offsite`, and to what time. `pg-pitr-drill.mjs` sets them |
| `ENSEMUS_DRILL_RECOVERY_TIMEOUT_SECONDS` | `pg-drill` | `3600` | When a drill gives up |

The scripts have more settings, which the file either fixes or leaves at these values: `ENSEMUS_BACKUP_DIR` (`/backups`), `ENSEMUS_WAL_ARCHIVE_DIR` (`/wal-archive`), `ENSEMUS_DRILL_FETCH_DIR` (`/drill-fetch`), `ENSEMUS_BACKUP_PASSWORD_FILE`, `ENSEMUS_BACKUP_ACCESS_KEY_FILE` and `ENSEMUS_BACKUP_SECRET_KEY_FILE` (the mounted secrets), `ENSEMUS_DRILL_HOLD` (`1`, which keeps the drill's server up to be read), and `ENSEMUS_BACKUP_ONCE` (`1` takes one backup or one copy and exits).

## Settings for the isolation report

`isolation-report` runs once, with the `isolation` profile, on a deployment whose tier is `dedicated`. Each of the last four is JSON, and has no default.

| Setting | What it does |
|---|---|
| `ENSEMUS_RELEASE_VERSION`, or `ENSEMUS_RELEASE` | The release the evidence is recorded against. One is required, and the first wins. `compose.yaml` passes only the second |
| `ENSEMUS_ISOLATION_FOREIGN_ENDPOINTS` | Another deployment's `database`, `temporal` and `objects` addresses, which this one should not be able to reach. Each is a list of an IP address as `host` and a `port` |
| `ENSEMUS_ISOLATION_FOREIGN_NAMESPACES` | Another deployment's Temporal namespaces, as a list of names |
| `ENSEMUS_ISOLATION_FOREIGN_BUCKETS` | Another deployment's buckets, as a list of names |
| `ENSEMUS_ISOLATION_DECLARATIONS` | What you state yourself about `backups`, `embeddings`, `telemetry` and `key_encryption_key`, in up to 200 characters each |

## Settings for operator commands

These commands are in the worker image and no service runs them. `compose.yaml` passes none of these settings, and `generate-install-secrets.mjs` makes no file for them. To use one, let its role log in, put its URL in a file, and mount that file in an override.

| Setting | Read by | The role behind it |
|---|---|---|
| `DATABASE_URL_OPERATOR` | `ops.js` `catalog`, `invoice`, `tenant provision`, `incident`, and the `authorize` and `coverage-*` commands of `desk` | `ensemus_operator`. It is created with no login and no password |
| `DATABASE_URL_SUPPORT` | `ops.js` `desk queue`, `show`, `reply` and `request` | `ensemus_support`. The same |
| `DATABASE_URL_ERASER` | `ops.js` `erase run` | `ensemus_eraser`. The same |
| `DATABASE_URL_MARKETPLACE` | `marketplace-operator.js` | `ensemus_marketplace`. Nothing creates it until you run `postgres/provision-marketplace.sql` yourself |

A command is `node dist/ops.js <area> <command> --file <json>`, and the areas are `catalog`, `tenant`, `erase`, `desk`, `incident` and `invoice`. It exits 0 when done, 1 when something is left to do, and 2 when it refused. `tenant`, `invoice` and `erase` also need `DATABASE_URL_APP`. For `tenant` and `invoice` that has to be the `ensemus_app` login, and for `erase` the `ensemus_worker` login. `erase run` and `marketplace-operator.js` need the store keys as well, and `erase run` can need `TEMPORAL_CODEC_KEY`. The `worker` service already holds the `ensemus_worker` login and those keys. See [Provisioning and suspension](provisioning-and-suspension.md) and [Support access](support-access.md).

## Settings for the project's own scripts

A deployment does not need these. They belong to the people who build, sign and rehearse a release.

| Setting | Read by | What it does |
|---|---|---|
| `ENSEMUS_RELEASE_SIGNER_COMMAND` | `build-release.mjs` | The command that signs a release. With none, a throwaway key signs, and the manifest says so |
| `ENSEMUS_RELEASE_PUBLIC_KEY_FILE` | `build-release.mjs` | The public key that goes with that signer |
| `ENSEMUS_REHEARSAL_PORT`, `ENSEMUS_REHEARSAL_NETWORK_PREFIX` | `bundle-rehearsal.mjs` | The port and addresses of its own stack. Default `18643` and `172.31` |
| `ENSEMUS_SETUP_CODE` | `demo-seed.mjs` | The setup code for a demonstration workspace, so it is not on the command line. `--setup-code-env` names another variable to read instead |
| `COMPOSE_PROJECT_NAME` | Compose, the gates | The project's name. The gates need a disposable one |

## Test-only settings

**These are not options for a real install.** They are for the project's own tests and gates, and several of them weaken what the product does.

| Setting | Used by | What it does |
|---|---|---|
| `ENSEMUS_TEST_BASE` | `tests/helpers/forms.ts`, the gates | The address tests talk to |
| `ENSEMUS_TEST_PG_PORT` | `compose.test.yaml`, `tests/helpers/stack.ts` | The host port tests reach PostgreSQL on |
| `ENSEMUS_TEST_OBJECTS_PORT` | `compose.test.yaml` | The host port tests reach the store on |
| `ENSEMUS_TEST_TEMPORAL_PORT` | `compose.test.yaml`, `compose.capture.yaml`, `tests/replay` | The host port tests reach Temporal on |
| `ENSEMUS_TEST_SMTP_CONTROL_PORT`, `ENSEMUS_TEST_MAILPIT_PORT` | `compose.test.yaml` | The control ports of the two test mail sinks |
| `ENSEMUS_TEST_MODEL_CONTROL_PORT` | `compose.test.yaml` | The host port of the stand-in model |
| `ENSEMUS_SCRIPTED_MODEL_ENDPOINTS` | `agent-worker`, set by `compose.test.yaml` | Origins that answer from a script and are not a model |
| `ENSEMUS_TEST_BACKUP_OVERLAY`, `ENSEMUS_TEST_BUSINESS_CONNECTORS`, `ENSEMUS_TEST_FEDERATION_ENABLED`, `ENSEMUS_TEST_FEDERATION_TEMPORAL`, `ENSEMUS_TEST_DATABASE`, `ENSEMUS_TEST_PRIVATE_MODEL_ENDPOINT`, `ENSEMUS_TEST_OTLP_SINK_FILE`, `ENSEMUS_TEST_PAYMENT_RESTORE_EXCLUSIVE`, `ENSEMUS_TEST_MARKETPLACE_REVIEW_PRIVATE_KEY_FILE` | Files under `tests` | Choose which suites run, and what they run against |
| `ENSEMUS_AI_ENABLED`, `ENSEMUS_API_RECORD_DIR` | `run-all-gates.sh`, files under `tests` | Says the stack has agents, and where API calls are recorded |
| `ENSEMUS_LIVE_CHECK` | `live-suite-check.js`, set by `compose.suites-live.yaml` | Lets the live Google and Microsoft check run. It skips approvals, so it is only for dedicated test tenants. It refuses any connection whose name does not start with `TEST ` |
| `ENSEMUS_CAPTURE_REPLAY`, `ENSEMUS_CAPTURE_ONLY`, `ENSEMUS_CAPTURE_WORKFLOWS` | `tests/replay` | Record workflow histories for the replay test |
| `ENSEMUS_RECALL_DATABASE_URL`, `ENSEMUS_RECALL_ALLOW_SCRATCH`, `ENSEMUS_RECALL_DIMENSION`, `ENSEMUS_RECALL_SAMPLES`, `ENSEMUS_RECALL_SIZES` | `tests/measure/knowledge-recall.measure.ts` | The database and the sizes of a search measurement |
| `ENSEMUS_NATIVE_SANDBOX_CHECK`, `ENSEMUS_NATIVE_RUNC`, `ENSEMUS_NATIVE_ROOTFS` | `packages/sandbox` | Turn on the sandbox checks that need a real Linux host, and say where its parts are |
| `ENSEMUS_TEST_FAKE_SIGNER_BEHAVIOUR`, `ENSEMUS_TEST_FAKE_SIGNER_KEY_FILE`, `ENSEMUS_TEST_FAKE_SIGNER_SECRET`, `ENSEMUS_WRITE_M4_EVIDENCE`, `ENSEMUS_AUTH_RESTORE_OWNED_TEST_DATABASE` | Files under `tests` | A stand-in signer, whether an evidence file is written, and which disposable database a restore test owns |
| `ENSEMUS_COMPOSE_AIRGAP` | `tests/helpers/stack.ts`, the gates | Adds the overlay that makes outside lookups unreachable |
| `ENSEMUS_AIRGAP_NETWORK_PREFIX` | The gates | The addresses of the gate's own stack |
| `ENSEMUS_UPGRADE_PORT` | `upgrade-gate.mjs` | The port for the gate's own stack. Default 18443 |
| `ENSEMUS_PARITY_MODE` | `parity-gate.mjs`, `tests/parity/harness.ts` | The mode a parity run expects |
| `NODE_TLS_REJECT_UNAUTHORIZED` | `tests/helpers/forms.ts` and `demo-seed.mjs`, set to `0` | Turns certificate checks off for tests. **Never set this on anything real** |
| `DISPATCH_URL`, `KILL_ON` | A test fixture | Crashes a dispatcher on purpose |

`compose.test.yaml` as a whole is test-only. It publishes the database, the store and Temporal to localhost, turns sign-up on by default, adds a second web replica and adds a mock identity provider. `compose.capture.yaml` and `compose.suites-live.yaml` are test-only too.

## When a setting is wrong

| What you set | What happens |
|---|---|
| `ENSEMUS_MODE` missing or unknown, `ENSEMUS_PUBLIC_URL` not a URL or ending in a slash | The first request fails, and so does the health check. The real message names the setting, but the log keeps only `errorCode` `ConfigError`, because the web tier strips error text from its logs |
| A required secret missing, or its file empty | The same `ConfigError`, in `web`. A worker logs its own crash event, such as `worker.crashed` or `agent_worker.crashed`, with `errorCode` `ConfigError` and exits |
| A model provider target, an evaluation key or a telemetry setting that cannot be read | `web` stops at start. For an evaluation key it also prints the reason. For a missing key, that is the command that makes one |
| `ENSEMUS_BILLING_ENABLED=true` with `ENSEMUS_MODE=sovereign`, or break-glass on with no length | `ConfigError` in each process that reads them |
| `ENSEMUS_OIDC_DISCOVERY_URL` set, with no client ID or secret | The same. **Every request fails, not only sign-in** |
| `TEMPORAL_CODEC_KEY` not 32 bytes | The process exits, and the log gives `errorCode` `Error` |
| `next_server_actions_key` missing | `web` exits with `Refusing to start: NEXT_SERVER_ACTIONS_ENCRYPTION_KEY_FILE is not set.` |
| `ENSEMUS_TRUSTED_PROXIES` unreadable | `proxy` will not start, and who is trusted does not widen |
| `ENSEMUS_ALLOW_SIGNUP` anything but `true` or `false` | `ConfigError`, as above. It does not fall back to on or off |
| `ENSEMUS_FRONT_PAGE` anything but `website` or `sign-in`, or a contact setting that is not an email address | `ConfigError`, as above |

A config error names the setting and never its value, so a secret cannot reach a log this way.
