---
title: Outbound traffic and telemetry
audience: operator
area: op-sovereign
tickets: [SEC-05, PLAT-16]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [infrastructure/compose/compose.yaml, infrastructure/compose/compose.airgap.yaml, infrastructure/compose/proxy/Caddyfile, infrastructure/compose/temporal/dynamicconfig.yaml, infrastructure/containers/Dockerfile.web, infrastructure/containers/Dockerfile.worker, infrastructure/scripts/air-gap-gate.mjs, infrastructure/scripts/air-gap-rules.mjs, packages/telemetry/src/index.ts, apps/web/src/server/runtime.ts, docs/specifications/deployment/SOVEREIGN_OFFLINE_ACCEPTANCE.md, docs/06-delivery/evidence/M1-report.md, workers/workflow/src/egress-gateway.ts, workers/workflow/src/connector-worker.ts, workers/workflow/src/checkout-composition.ts, workers/workflow/src/clamd.ts, workers/workflow/src/isolation-probes.ts, packages/saas/src/checkout.ts, packages/connectors/src/email/index.ts, apps/web/src/server/api.ts, docs/00-foundation/adr/ADR-027-verified-external-actions.md, docs/05-operations/05-container-deployment-runbook.md, packages/intelligence/src/net/guard.ts, packages/intelligence/src/adapters/index.ts, tests/unit/bundle-tools-offline.test.ts, workers/workflow/src/diagnostics-command.ts, packages/config/src/index.ts, packages/config/src/model-routes.ts, packages/auth/src/sso.ts, infrastructure/compose/compose.models.yaml, infrastructure/compose/compose.business.yaml, infrastructure/compose/compose.public.yaml, infrastructure/compose/compose.malware-scan.yaml, infrastructure/compose/compose.backup.yaml, infrastructure/scripts/test-stack-settings.mjs, infrastructure/scripts/tool-images.mjs, .github/workflows/ci.yml, workers/workflow/src/webhook-sender.ts, packages/domain/src/outgoing-webhooks.ts, packages/application/src/telegram-commands.ts, docs/00-foundation/adr/ADR-071-links-keys-and-addresses.md]
tests: []
---

# Outbound traffic and telemetry

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

This page says what in the stack is built to contact the outside, how each thing is turned on, and what has been measured. The mode does not choose any of this: `ENSEMUS_MODE` changes no network setting, so Cloud, BYOM and Sovereign run under the same rules.

**This page does not say any deployment is ready for an isolated network.** No air-gap readiness is claimed anywhere, and the delivery plan allows that only after the offline acceptance test passes on released binaries, which has not happened. <!-- not-a-claim -->

## What the stack does with no options set

Start `compose.yaml` with no profile, and these are the settings that matter here:

| Part | What is set | Where |
|---|---|---|
| Proxy | `admin off`, `tls internal` and `skip_install_trust`, so there is no certificate request, no admin API and no change to any trust store | `infrastructure/compose/proxy/Caddyfile` |
| Temporal server | The server's version check is off twice: `TEMPORAL_VERSION_CHECK_DISABLED` and `frontend.enableServerVersionCheck` | `infrastructure/compose/compose.yaml`, `temporal/dynamicconfig.yaml` |
| Web image | `NEXT_TELEMETRY_DISABLED=1`, at build and at run | `infrastructure/containers/Dockerfile.web` |
| Internal names | Pinned to fixed addresses in `extra_hosts`, so a stopped service's name is not looked up on your site's DNS | `infrastructure/compose/compose.yaml` |
| Ensemus logs | Written to the container's standard output, from an allowlist of fields. No exporter sends them anywhere | `packages/telemetry/src/index.ts` |
| Traces and metrics | Not sent, because `ENSEMUS_OTEL_ENDPOINT` is empty | `infrastructure/compose/compose.yaml` |
| Offline tools | `verify-bundle.mjs`, `install-bundle.mjs` and the sealing tools have no network code, and a unit test reads their sources to hold that. `install-bundle.mjs` runs Docker, always with `--pull never` | `tests/unit/bundle-tools-offline.test.ts` |
| Diagnostics | The export writes a file, and no command sends it. See [The diagnostic export](diagnostics-export.md) | `workers/workflow/src/diagnostics-command.ts` |

**Nothing reports to Ensemus or to a vendor.** Reading the code finds no path that sends usage, logs or errors to Ensemus or a vendor, and none that checks for updates or a license over the network. The one telemetry setting, `ENSEMUS_OTEL_ENDPOINT`, sends traces and metrics to a collector of your own. It is empty by default. This rests on that reading and on the count from the gate below, since no separate audit of it exists. If you ship container logs somewhere, that is your own choice and your own path.

**The Compose networks do not block anything by themselves.** `edge`, `data`, `temporal` and `temporal-db` are ordinary Docker networks with a default route. With no options set, nothing in the stack is configured to use it, and the gate below looks for attempts, but the file itself does not stop one. Four others are marked `internal`, so they have no route out: `agents`, `connectors`, `mail` and `federation`. The workers there reach the outside only through a gateway on the `outbound` network. To stop traffic at your site, use your own firewall.

## What you can turn on

Each of these opens a path that is closed until you ask for it. Each gateway forwards to one `host:port` and nothing else. Webhooks to other systems use no gateway, so turning them on opens more than one address.

| Path | Off until | Who connects | To where |
|---|---|---|---|
| One sign-in provider for the deployment, over OIDC | You set `ENSEMUS_OIDC_DISCOVERY_URL` and `ENSEMUS_OIDC_CLIENT_ID`, and add `compose.sign-in.yaml` for the client secret | `web` | The identity provider you named. See [Identity providers](identity-providers.md) |
| Sending email | You start the `connectors` profile and set `ENSEMUS_EGRESS_TARGET` and `ENSEMUS_CONNECTORS_ENABLED=true` | `egress-gateway`, for `connector-worker` | One relay, as one `host:port` |
| Account email, such as invitations and password resets | You start the `mail` profile and set `ENSEMUS_MAIL_RELAY_TARGET` and `ENSEMUS_MAIL_ENABLED=true` | `mail-gateway`, for `mail-worker` | One relay |
| Google Workspace | You start the `suite-google` profile with `connectors`, and set the `ENSEMUS_EGRESS_GOOGLE_*_TARGET` settings | Five gateways, for `connector-worker` | One Google host each |
| Microsoft 365 | You start the `suite-microsoft` profile with `connectors`, and set `ENSEMUS_EGRESS_MS_GRAPH_TARGET` and `ENSEMUS_EGRESS_MS_LOGIN_TARGET` | Two gateways, for `connector-worker` | One Microsoft host each |
| Business systems and MCP tools | You add `compose.business.yaml`, start a `business-*` profile and set its target, such as `ENSEMUS_CRM_ADAPTER_TARGET` | That system's own gateway, for `connector-worker` | One adapter or MCP server |
| Phone and Telegram alerts | You start the `alerts` profile and set `ENSEMUS_EGRESS_TELEGRAM_TARGET` and the three `ENSEMUS_EGRESS_PUSH_*_TARGET` settings | Four gateways, for `alert-worker` | Telegram, and the phone and browser makers' push services. If an organization lets people work from Telegram, titles of work that is not confidential, and what people write to the bot, pass through Telegram |
| Voice messages to the Telegram bot | You add `compose.speech.yaml` to the `alerts` profile and set its address, model and key | `egress-speech`, for `alert-worker` | One speech service. It is sent the sound of voice messages from people whose organization allows voice. The sound is not kept here |
| Webhooks to other systems | You set `ENSEMUS_OUTGOING_WEBHOOKS=on` in `.local/ensemus.env` | `worker` itself, with no gateway | Any public HTTPS address an organization adds, on port 443. It sends IDs, times and the kind of change, and no titles or content. It refuses private and internal addresses, and does not follow a redirect |
| Card payments through Paddle | You start the `checkout-paddle` profile and set `ENSEMUS_EGRESS_PADDLE_TARGET` | `egress-paddle`, for `connector-worker` | Paddle |
| Traces and metrics | You set `ENSEMUS_OTEL_ENDPOINT` | `web`, `worker` and `dispatcher` themselves, with no gateway | Your own collector. See [Observability](observability.md) |
| A public certificate | You add `compose.public.yaml` | `proxy` | Let's Encrypt. The proxy then listens on ports 80 and 443 in place of its usual one |
| A backup copy kept elsewhere | You add `compose.backup.yaml` and point `ENSEMUS_BACKUP_OBJECT_ENDPOINT` away from the stack's own store | `pg-backup-offsite`, with no gateway | The store you named |
| A model provider on the internet | You add `compose.models.yaml`, start that provider's `model-*` profile and set its target, such as `ENSEMUS_EGRESS_OPENAI_TARGET` | That provider's own gateway, such as `egress-openai`, for `agent-worker` | One provider, as one `host:port`. See "Hosted model providers" in `docs/05-operations/05-container-deployment-runbook.md`. A model server of your own uses the `model-local` profile in the same file |
| A malware scanner of your own, outside the stack | You set `ENSEMUS_CLAMD_ADDRESS` to its address, in a Compose file | `knowledge-worker` itself, with no gateway | That scanner. Each file it checks is sent there without encryption |
| The isolation report | You set `ENSEMUS_ISOLATION_FOREIGN_ENDPOINTS` and run `isolation-report` | `isolation-report` itself, with no gateway, once per run | Each address you listed, to see whether it answers. It sends no data |

**For webhooks to other systems, keep a firewall rule as well.** `worker` looks each name up once, refuses it if any address is private or internal, and connects only to an address it checked. It cannot know about a public address that is really yours, such as an office network with public addresses. So do not let `worker` reach your internal network, apart from what the stack needs.

Three things people may expect here open no path. An organization's own SAML sign-in is carried by the person's browser, and its metadata is pasted in, so `web` contacts no provider. The malware scanner in `compose.malware-scan.yaml` sits on a network with no route out and never downloads signatures. You bring those in yourself. For Payme and Click, the person's browser goes to the provider's page and the provider calls your deployment, so the stack contacts neither.

**Building is separate.** `docker compose up --build` and `docker compose build` download images, npm packages and Debian updates to the host before anything starts. An install from an offline bundle builds nothing.

The tests for sending email use a test relay.

## How the email path is built

- `connector-worker` holds the connector credentials. It is on the `connectors` network alone, which is `internal: true`, so it has no route out. It reaches PostgreSQL, Temporal and the gateway.
- `egress-gateway` holds no secret and reaches no database. It forwards bytes to the one target you named, and TLS runs through it, so it sees only ciphertext.
- `web` is on neither network. The `mail` profile is built the same way, with `mail-worker` and `mail-gateway` on the `mail` network. On a Sovereign site, make the target an on-site relay, and have your firewall limit the `outbound` network to it.
- An install with no relay runs no profile, and these two services do not exist.

```sh
COMPOSE_PROFILES=connectors \
ENSEMUS_CONNECTORS_ENABLED=true \
ENSEMUS_EGRESS_TARGET=relay.example.invalid:587 \
docker compose -f infrastructure/compose/compose.yaml up -d --wait
```

**Do not store a real credential yet.** The design behind this path has not had its outside security review, so use generated values and a test relay until it has.

## What the outbound gate tests

The check is a script that CI runs, and it counts attempts instead of trusting settings:

```sh
node infrastructure/scripts/air-gap-gate.mjs --control
node infrastructure/scripts/air-gap-gate.mjs
```

**Never run it on a machine that runs a deployment.** It uses a Compose project of its own, with a new name for each run, and deletes that project's volumes before and after. It refuses to start under an ordinary project name. But it builds over the same image names, uses the same port and network range, and changes the machine's firewall. Use a separate machine with nothing on it.

- It adds a firewall rule to Docker's `DOCKER-USER` chain that drops and counts any new connection from the stack's addresses to anywhere else, and installs it before the first container starts. The range is `172.30.0.0/16`, unless `ENSEMUS_AIRGAP_NETWORK_PREFIX` names another.
- It points every container's DNS at an unreachable test address, using its own Compose overlay, so a lookup of an outside name also becomes a counted packet.
- It runs the stack tests in rounds, with `ENSEMUS_COMPOSE_AIRGAP=1`. They include sharing between companies, a hosted deployment with billing, and the public API. It then stops `web-2`, `web`, `objects`, `valkey`, `temporal` and `postgres` one at a time, and asks through the proxy for answers that prove each outage really happened. Last comes the restore drill.
- `--control` makes a deliberate attempt from inside `web`. A gate that cannot see that attempt fails, so run the control first.
- `--outages` runs only the outage round. `--connectors` is a round of its own, where mail goes to a test relay inside the counted subnet. It fails if no mail reached that relay. `--keep` leaves the stack up at the end.

It needs Docker, and the rights to run a privileged helper container, `nicolaka/netshoot:v0.14`, on the host's network.

Success ends with this line, and exit status 0:

```text
OK: the stack ran offline with zero outbound attempts.
```

`--control` ends with `OK: the gate can see outbound attempts.`, and `--connectors` with `OK: mail reached the relay, and nothing else was contacted.`

## How to tell it failed

| What it prints | What it means |
|---|---|
| `FAILED: something tried to reach the outside network.` | The count went up. `Offending packets:` above it names each one, and `Container addresses:` says which container holds each address |
| `FAILED: ... did not pass while offline.` | The round it names failed, whatever the count says |
| `FAILED: during the outages, requests did not get the answer that proves them:` | A request went astray in an outage round, so that round proves nothing about the name it was testing |
| `FAILED: no mail reached the test relay, so this round proved nothing.` or `FAILED: something other than the relay was reached.` | The `--connectors` round failed |
| `FAILED: the gate did not detect a deliberate outbound attempt.` | The control failed. Do not believe any zero from this machine |

It also refuses to report a result it cannot stand behind. These two lines stop the run with a failure, as they should:

```text
The stack is not all on 172.30.0.0/16, so this cannot pass: ...
Air-gap rule is missing, so this result cannot be trusted
```

## What has and has not been done

- **Done:** `docs/06-delivery/evidence/M1-report.md` records a run with zero attempts, counted from before first boot, over 34 stack tests, and a control that saw its deliberate attempt. That was a stack built by the same job, with what existed at that date. CI now runs the control, the full gate and the `--connectors` round for each pull request, and for pushes to `main` and to milestone branches. Those runs cover the features in the rounds above. This page cannot show their results, so look at the CI run for your commit.
- **Not covered:** the gate starts none of the optional gateways except the mail relay in `--connectors`. It says nothing about model providers, Google, Microsoft, Paddle, alerts, webhooks to other systems or your own collector.
- **Not done:** the offline acceptance test in `docs/specifications/deployment/SOVEREIGN_OFFLINE_ACCEPTANCE.md` has not been passed, on any build. The packet capture and DNS log it asks for are not kept by this gate, which only prints offending packets when there are some.
- **Not done:** the audit for `SEC-05` is not in the repository. Nothing has inspected a running product for a phone-home beyond what this gate counts.
- **Not done:** nothing has been measured on your network, or with your identity provider or relay.
- **What the gate cannot see:** a container off the watched subnet, which is why it refuses that case, and anything your host does outside Docker.

To check a real deployment, use your own firewall and DNS logs, and look for anything leaving the stack's addresses. Ensemus has no tool for measuring a running production install yet.

## When it refuses

Outbound paths that are not set up fail closed. This is what you will see:

| Situation | What happens |
|---|---|
| A gateway has no target, or a target that is not one `host:port` | It refuses to start, and logs `egress_gateway.no_target` |
| `ENSEMUS_OTEL_ENDPOINT` is not an address the product accepts | The services that read it stop at start, and do not run without telemetry |
| `ENSEMUS_CONNECTORS_ENABLED` is not `true` | The product says `This connector is not available on this deployment.`, nobody can create a connection, and the webhook address answers 404 |
| A relay does not offer TLS, with `ENSEMUS_SMTP_TLS` at its default | The send ends as not sent, with `TLS_REQUIRED`. Nothing goes in the clear. Set `none` only for a relay on a network you trust |
| A connector tries to reach anything else | It has no route. The connector code has only the gateway to connect to, and the caller names no host |

Turning a path on is the operator's alone, and it applies to the whole deployment. There is one thing an organization chooses: once you turn on webhooks to other systems, its owners and admins decide which addresses they go to.
