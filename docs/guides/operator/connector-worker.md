---
title: The connector worker and egress gateway
audience: operator
area: op-run
tickets: []
modes: [cloud, byom, sovereign]
status: written_untested
sources: [docs/00-foundation/adr/ADR-027-verified-external-actions.md, workers/workflow/src/connector-worker.ts, workers/workflow/src/egress-gateway.ts, infrastructure/compose/compose.yaml, docs/05-operations/05-container-deployment-runbook.md, docs/06-delivery/evidence/M3-report.md, packages/workflows/src/external-action-workflow.ts, packages/workflows/src/external-action-step.ts, packages/domain/src/webhook.ts, apps/web/src/lib/webhook-limiter.ts, apps/web/src/server/api.ts, packages/application/src/errors.ts, workers/workflow/src/worker-limits.ts, workers/workflow/src/connector-composition.ts, packages/application/src/webhooks.ts, packages/application/src/external-actions.ts, packages/database/migrations/0571_platform_mail_security.sql, packages/domain/src/alerts.ts, infrastructure/compose/compose.business.yaml, packages/contracts/src/business-adapter.ts, apps/web/src/server/rule-hook-ingress.ts]
tests: []
---

# The connector worker and egress gateway

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

The connector worker and its fixed-target relays carry supported external actions, synchronization and webhooks. They are off by default, and no install needs them.

**Use generated test values against a test relay only, for now.** The design needs an outside security review before any real credential is stored. The M3 report records the tests for this path passing on a local stack, against a test relay. It records no real provider or relay.

## What each one is

The rule is that one service has credentials and no route out, and one has a route out and no credentials.

| Service | Holds | Reaches | Cannot reach |
|---|---|---|---|
| `connector-worker` | Its own database login and the secrets database URL, the private sealing key, the Temporal codec key, and any OAuth client secret or Paddle key you mount | PostgreSQL, Temporal and its gateways, on the internal `connectors` network | Anything else. That network has no route out |
| `egress-gateway`, and each optional gateway | No secret | The `connectors` network, and the one target you name for it, over `outbound` | Any database, or any other target |
| `web` | Can seal a secret, and cannot unseal one | Neither network | The connector worker and the gateway |

The gateway forwards bytes and reads nothing. TLS runs through it, from the connector to the relay, so it sees ciphertext. All parsing of what strangers send happens in the connector worker, on the network with no way out.

## With the profile off

There is no connector worker and no gateway, so nothing goes out this way. The API answers `CONNECTOR_NOT_AVAILABLE`, with the words "This connector is not available on this deployment." The webhook address answers 404. The addresses for rules and shared inboxes are separate, and answer with this profile off too.

## Turning it on

Set these in the environment Compose reads. `compose` is the helper from [Installing with Docker Compose](install-compose.md). To keep them, put them in `.local/ensemus.env`. One you only export is gone in your next shell, and the next `compose up` from there goes back to the default.

| Setting | What it does | Default |
|---|---|---|
| `COMPOSE_PROFILES=connectors`, or `--profile connectors` | Starts the worker and SMTP gateway. Google, Microsoft and Paddle relays require their separate optional profiles. Use it on every Compose command, because a command without it does not see them | Off |
| `ENSEMUS_CONNECTORS_ENABLED=true` | Lets `web` create connections and answer the webhook route. Leave it false unless the worker runs, so no row waits for a worker that is not coming | `false` |
| `ENSEMUS_EGRESS_TARGET=host:port` | The one relay the gateway forwards to. One name and one port: not a list, a URL or a path | Empty, and the gateway will not start |
| `ENSEMUS_SMTP_TLS` | Anything but `none` requires TLS, and a relay that does not offer it is refused. Set `none` only for a relay on a trusted site network | `required` |
| `ENSEMUS_SMTP_MESSAGE_ID_DOMAIN` | The domain in each Message-ID. It is what someone searches the relay's log for | `ensemus.invalid` |
| `ENSEMUS_MAIL_ID_DOMAIN` | The same, for mail sent through Google or Microsoft. A value that is not a host name stops the worker | The host of `ENSEMUS_PUBLIC_URL` |
| `ENSEMUS_CONNECTOR_ACTIVITY_SLOTS` | How much the worker does at once, from 1 to 32. It opens this many database connections and 2 more. Anything else stops it | `8` |

Google, Microsoft, checkout and business adapters have settings of their own. [Configuration reference](configuration.md) lists every one.

```sh
export COMPOSE_PROFILES=connectors
export ENSEMUS_CONNECTORS_ENABLED=true
export ENSEMUS_EGRESS_TARGET=relay.example.invalid:587
compose up -d --wait
compose ps connector-worker egress-gateway
compose logs --tail 20 connector-worker egress-gateway
```

**Success:** both are `healthy`, and the logs hold `connector_worker.started` and `egress_gateway.started`. **Failure:** see "When it refuses" below.

Use `--profile suite-google` with `--profile connectors` for Google routes,
`--profile suite-microsoft` for Microsoft routes, or `--profile checkout-paddle` for Paddle.
Configure every selected relay target before starting its profile; an empty target still refuses
startup. The target settings are `ENSEMUS_EGRESS_GOOGLE_API_TARGET`,
`ENSEMUS_EGRESS_GOOGLE_OAUTH_TARGET`, `ENSEMUS_EGRESS_GOOGLE_GMAIL_TARGET`,
`ENSEMUS_EGRESS_GOOGLE_DOCS_TARGET`, `ENSEMUS_EGRESS_GOOGLE_SHEETS_TARGET`,
`ENSEMUS_EGRESS_MS_GRAPH_TARGET`, `ENSEMUS_EGRESS_MS_LOGIN_TARGET` and
`ENSEMUS_EGRESS_PADDLE_TARGET`. Leaving these optional profiles off starts no provider relay and requires no provider
credentials. The base connectors profile still requires its SMTP target.

**On a Sovereign site**, make the target an on-site relay, and have the site's firewall limit the `outbound` network to it. An install with no relay runs no profile, and makes no attempt. This page does not say that a site is isolated: that is for the offline acceptance test. See [outbound traffic](outbound-traffic.md).

## Turning it off

Remove the profile, and set `ENSEMUS_CONNECTORS_ENABLED` back to false. Nothing goes out. An approved action still waiting for a worker stays waiting for up to an hour, and then ends failed with `CONNECTOR_UNAVAILABLE`, which reached nobody. Asking again takes a new approval.

To stop sends at once, during an incident, stop the worker alone:

```sh
compose --profile connectors stop connector-worker
```

## The unknown queue

`unknown` means an attempt could have gone through and the relay cannot say. For email that is every timeout after the end of a message. Ensemus never retries one, and never guesses. A person has to look.

- **Who is told:** the accountable owner and whoever asked, in their inbox, once. Email, Telegram and browser alerts carry it too, if you run the `mail` or `alerts` profile and the person's own settings allow it. No alert reaches an operator. An unknown action nobody opens stays unknown.
- **Who answers:** the accountable owner, and organization owners and admins who can see the work, on the external actions page under `Needs a decision`. They search the relay's log for the Message-ID shown, and say what they found. There is no send button there.
- **What you do:** give those people access to the relay's log, because the answer is only there. Watch how many are waiting, and how old they are.

This prints counts and no content:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select organization_id, count(*), min(updated_at) from integrations.external_actions
   where status = 'unknown' group by 1"
```

An action in `sending` or `reconciling` for more than a few minutes usually means the connector worker is not running. Temporal holds its run, and it carries on when the worker returns. How often a false `unknown` happens has not been measured, because no real relay has been used.

## Webhooks that cannot be applied

The web tier stores what arrives, and answers 202 without believing it, so a sender cannot tell from the answer that its signature failed. The outcome is on the delivery row. Bodies are dropped at every ending, and a delivery never retries itself into a loop.

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select organization_id, endpoint_id, state, reject_code, count(*)
   from integrations.webhook_deliveries group by 1, 2, 3, 4"
```

| What you see | What it means | What to do |
|---|---|---|
| `rejected`, `BAD_SIGNATURE` or `SIGNATURE_MISSING` | The sender's secret or code is wrong, or someone who is not the sender has the address | Check the sender. If nobody you know sent it, replace the endpoint |
| `rejected`, `TIMESTAMP_OUTSIDE_WINDOW` | A replay, or a sender's clock off by more than the window | Check the sender's clock. A replay is safe to ignore |
| `rejected`, `MALFORMED_PAYLOAD` | Signed correctly, and it makes no sense. It ended here, and is not retried | Tell the sender. They need to send a corrected event |
| `rejected`, `SECRET_UNAVAILABLE` | Not the sender's fault. The worker could not open the signing secret, and the bytes are gone | Fix the sealing key first. Then the sender has to send it again |
| `rejected`, `NOT_PROCESSED_IN_TIME` | Nobody verified it within 24 hours, usually because the worker was down | Start the worker. The sender has to send it again |
| `duplicate` | That event ID was already applied, so nothing happened | Nothing |
| `received`, and old | The worker or Temporal is down, or the event is dead in the outbox | Check the worker. Put dead events back, as in [workers and workflows](workers-and-workflows.md) |

A sender getting 429 has hit a limit. These are starting values in the code, not measurements: 300 calls a minute from one address for tokens nobody issued, 3000 a minute on one web replica, and each endpoint's own limit on its row. Someone with a leaked address can fill that endpoint's window, and delay genuine callbacks. Make a new endpoint and move the sender to it. No page or API call disables the old one yet, so you do it directly, and it takes effect at once:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "update integrations.webhook_endpoints set state = 'disabled' where id = '<endpoint id>'"
```

## When it refuses

| What you see | What it means | What to do |
|---|---|---|
| `egress_gateway.no_target`, and the gateway exits | That gateway's target setting is empty, or is not one `host:port` | Set it. The refusal is the point: with no target there is nowhere it may send |
| `egress_gateway.target_unreachable` | The relay did not answer. This is the relay or the route to it, not Ensemus | Check the relay. What each action then shows depends on how far it got, so read its page |
| `egress_gateway.at_capacity` | The gateway refused a connection. Its limit, 32 connections, is in the code, and has not been tuned against load | Look at how many sends are running, and whether the relay has stalled |
| `connector_worker.crashed` with an `errorCode` | Often a missing secret or no Temporal. `ConfigError` means a setting, and the log does not say which | Read the code, and check `DATABASE_URL_SECRETS` and `SECRET_SEALING_PRIVATE_KEY` |
| `egress_gateway.idle_closed` | A connection carried nothing for 120 seconds, and the gateway closed it | Look at whether the relay has stalled |
| TLS refused by the connector | The relay does not offer TLS, or its name does not match | Fix the relay. Do not set `ENSEMUS_SMTP_TLS=none` for a relay that is not on a trusted site network |

The gateway logs codes only. Who connected, and to what, are not written down. So a relay's log, not Ensemus's, is where a message is traced.

## After a restore

A restore to before a send loses the attempt row, and that action goes back to `ready`. If Temporal was restored too, the same mail can go again. **The code does not stop this, so a person must.** Keep the connector worker stopped until someone has reviewed the unsettled actions. See [after a restore](after-a-restore.md).

## What this does not show

- That a real relay or provider works.
- That a message reached an inbox. `sent` means the mail server accepted it.
- Exactly-once delivery. It is at most one effect from this side, and an honest `unknown` when nobody can say.

## Optional business adapter routes (BYOM and Sovereign)

Business adapters use the protocol in `packages/contracts/src/business-adapter.ts`. Each kind gets one fixed-target gateway. They are not vendor integrations by themselves; deploy an adapter for your actual source, with credentials and source ACL mapping. Multi-tenant Cloud routing remains unqualified, and configuring these routes in Cloud is refused.

Use `infrastructure/compose/compose.business.yaml` alongside the core Compose file and an already configured connector profile. That profile currently also requires the existing SMTP gateway target. The relay profiles are independent. Keep a route unset when its relay is not running, so setup does not offer it.

| Kind | Optional profile | Operator target setting | Shared web/worker route setting |
|---|---|---|---|
| CRM | `business-crm` | `ENSEMUS_CRM_ADAPTER_TARGET=adapter.example.invalid:443` | `ENSEMUS_EGRESS_GATEWAY_CRM=egress-crm:2525` |
| Ticketing | `business-ticketing` | `ENSEMUS_TICKETING_ADAPTER_TARGET=adapter.example.invalid:443` | `ENSEMUS_EGRESS_GATEWAY_TICKETING=egress-ticketing:2525` |
| Accounting | `business-accounting` | `ENSEMUS_ACCOUNTING_ADAPTER_TARGET=adapter.example.invalid:443` | `ENSEMUS_EGRESS_GATEWAY_ACCOUNTING=egress-accounting:2525` |
| Meeting notes | `business-meeting-notes` | `ENSEMUS_MEETING_NOTES_ADAPTER_TARGET=adapter.example.invalid:443` | `ENSEMUS_EGRESS_GATEWAY_MEETING_NOTES=egress-meeting-notes:2525` |
| Tools from another system (MCP) | `business-mcp` | `ENSEMUS_MCP_SERVER_TARGET=tools.example.invalid:443` | `ENSEMUS_EGRESS_GATEWAY_MCP=egress-mcp:2525` |

The values above are examples, not real targets. Put only the selected routes in the operator env file. Include both Compose files and the matching profile whenever creating those services. Web receives route metadata without joining the connector or outbound networks; only the worker opens the fixed relay. The relays hold no credential. `ENSEMUS_BUSINESS_TLS` defaults to `required`; a site CA can be supplied as public PEM in `ENSEMUS_BUSINESS_CA_PEM`. Certificate checking remains enabled. Do not use `none` on an untrusted network.

The company administrator grants a local read/write ceiling while supplying a manual credential. This is not a provider OAuth consent receipt or a claim that the key has those permissions. The source still independently authorizes every request. Fields and streams are checked against the connector's allowlist; every write still uses the existing immutable approval and receipt path. No selected streams means no source read. Revocation immediately closes stored-record access and the worker revokes the sealed lease.

For the MCP route, also set `ENSEMUS_MCP_TLS_NAME` to the name on that server's certificate, such as `tools.example.invalid`. The worker refuses to start without it. The certificate must come from a public authority, because there is no setting for a site CA on this route yet. Ensemus sends the server no credential, so do not point it at one that is open to anyone else. The worker asks it for its tools every 15 minutes, and none can be used until a company administrator has reviewed it.

For a meeting notes adapter, enter the relay target's certificate name and a read credential when adding the connection. A sync keeps only the resource identifier, version, title, classification and mapped source grants. The organizer selects an accessible source when creating a meeting. The import reads its text only after everyone has consented and an administrator has approved that connection. The worker rechecks those conditions before the request and before storing the reply. Live credentials and real meeting content remain gated on the security review and consent decisions in ADR-033.

Qualification in the current candidate uses generated credentials, actual TLS, native PostgreSQL roles and real connector sync activities. It does not qualify a vendor adapter, live provider or complete Temporal deployment. See the current release-candidate report for exact results.
