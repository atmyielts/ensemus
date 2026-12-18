---
title: Running local models
audience: operator
area: op-sovereign
tickets: []
modes: [sovereign]
status: written_untested
sources: [infrastructure/compose/compose.models.yaml, infrastructure/compose/compose.yaml, workers/workflow/src/egress-gateway.ts, workers/workflow/src/agent-composition.ts, packages/config/src/index.ts, packages/config/src/model-routes.ts, packages/policy/src/endpoint.ts, packages/policy/src/egress.ts, packages/intelligence/src/net/guard.ts, packages/intelligence/src/adapters/index.ts, packages/intelligence/src/embedding-adapter.ts, packages/intelligence/src/knowledge-model-gateway.ts, packages/intelligence/src/probe.ts, packages/application/src/ai/model-profiles.ts, packages/domain/src/ai-providers.ts, infrastructure/scripts/build-bundle.mjs, infrastructure/licenses/components.json, tests/unit/model-settings-agree.test.ts]
tests: [tests/unit/model-settings-agree.test.ts]
---

# Running local models

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can point Ensemus at a model server you run yourself, on the machine that runs Docker or elsewhere on your network. **Ensemus does not ship a model, and does not start or update one.** You choose the model, its license and its hardware. This page opens the way from Ensemus to that server. An owner or admin of the organization then adds the model in the product, as in [Using your own models](../user/your-own-models.md).

## Before you start

- **A server that speaks OpenAI's request format.** Ensemus calls `/chat/completions` below the address you give. For preparing documents for search it calls `/embeddings`. Ranking uses `/chat/completions` as well, with a JSON schema. A server that lacks one of these cannot do that job.
- **A model that can do what your assistants need.** When an assistant needs a fixed answer format, Ensemus sends a JSON schema with the request. When it uses tools, the model has to support tool calls. Nothing here says which models are good enough, because none has been measured.
- **A source install.** The file used below, `compose.models.yaml`, is not in an offline bundle. So an install from a bundle has no shipped way to reach a local model today. See [Installing from an offline bundle](offline-install.md).

**The server has to run the model itself.** Some servers pass requests on to a hosted model. Ensemus cannot see that, and it would send your company's work outside.

## How it connects

`agent-worker` makes every model call. It sits on the `agents` network, which has no route out, so it cannot reach your server by itself. A small gateway, `local-model`, sits beside it and forwards bytes to the one target you name. The gateway holds no secret and reaches no database.

| Part | Value |
|---|---|
| Compose file | `infrastructure/compose/compose.models.yaml` |
| Profile | `model-local` |
| Target setting | `ENSEMUS_LOCAL_MODEL_TARGET`, as one `host:port` |
| Allowed address setting | `ENSEMUS_PRIVATE_MODEL_ENDPOINTS` |
| What `agent-worker` connects to | Scheme `http`, name `model.internal`, port `2525` |

There is one gateway and one target, so one server. That server can offer several models, and each is added in the product under its own name.

**Adding your server's own address to `ENSEMUS_PRIVATE_MODEL_ENDPOINTS` is not enough.** The product would accept it, and the connection test would fail, because nothing would carry the request there.

## Step 1: make the server reachable

Containers reach the Docker machine by the name `host.docker.internal`. On Linux, a server that listens only on `127.0.0.1` cannot be reached that way. Have it listen on Docker's bridge address as well, and use the machine's firewall to keep others away from it.

## Step 2: set the two settings

Add the target to your settings file. This example is a server on the Docker machine, on port 11434:

```sh
echo 'ENSEMUS_LOCAL_MODEL_TARGET=host.docker.internal:11434' >> .local/ensemus.env
```

Then open `.local/ensemus.env` in an editor and set `ENSEMUS_PRIVATE_MODEL_ENDPOINTS` to the gateway's address. Write it as one address with no path: scheme `http`, name `model.internal`, port `2525`. The comment above `local-model` in `compose.models.yaml` shows it written out. It takes several addresses, with commas between them. Each entry is compared by scheme, name and port.

An address on the list may be private or plain HTTP. An organization cannot change the list, and nothing on it can allow a cloud machine's metadata address.

## Step 3: start the gateway

Every later Compose command needs both files and the profile. So change the `compose` helper from [Installing with Compose](install-compose.md), in each shell you use:

```sh
compose() { docker compose --env-file .local/ensemus.env -f infrastructure/compose/compose.yaml -f infrastructure/compose/compose.models.yaml --profile model-local "$@"; }
compose up -d --wait --wait-timeout 300
compose ps local-model agent-worker web
compose logs --tail 20 local-model
```

`web` and `agent-worker` read the same list, so both are recreated when it changes. If you use other profiles, add them to the helper as well.

**Success:** all three are `running` and `(healthy)`, and the log holds `egress_gateway.started`. This shows only that the gateway is up. It has not called your server yet.

## Step 4: add the model in the product

An owner or admin opens **Administration**, then **Models**, and adds **A model on your own network**. Give them these values:

- **Address:** scheme `http`, name `model.internal`, port `2525`, then the path your server uses, which is often `/v1`.
- **Model name at the provider:** the name your server knows the model by.

A key is optional. Saving one for a local model does not need `ENSEMUS_MODEL_CREDENTIALS_REVIEWED`, which is for models outside your network.

They then choose **Test this model**. The test sends one short fixed prompt through the gateway, waits up to a minute, and passes on any short text answer. After that they still have to set prices and say what the model may be sent. [Model providers and routing](../user/model-providers.md) has those steps.

**Restricted information** can be sent only to a model on your own network that is marked **We run this model ourselves**, with **Restricted** ticked. Ensemus relies on that answer and does not check it.

## What to know about this route

- **Plain HTTP is not encrypted.** The text of each request crosses the link from the gateway to your server in the clear. Keep that link on a network you trust.
- **If your server uses HTTPS,** its certificate has to be for the name `model.internal` and be trusted by the worker. No setting in the shipped files adds a certificate authority for this, so plain HTTP is the only route that works as shipped.
- **Slow models:** the gateway closes a connection that has been quiet for 900 seconds. It carries up to 32 connections at once.
- **Outbound traffic:** the gateway is on the `outbound` network. Have your firewall limit that network to your model server. See [Outbound traffic and telemetry](outbound-traffic.md).

## When it does not work

A failed connection test writes `model_probe.failed` to the `agent-worker` log, with a code:

```sh
compose logs --tail 100 agent-worker | grep model_probe.failed
compose logs --tail 100 local-model
```

| What you see | What it means | What to do |
|---|---|---|
| `egress_gateway.no_target`, and the gateway keeps restarting | The target is empty, or is not one `host:port` | Set `ENSEMUS_LOCAL_MODEL_TARGET` again, with no scheme and no path |
| `egress_gateway.target_unreachable` | Nothing answered at the target within 10 seconds | Check that the server runs and listens where Docker can reach it, then the firewall |
| `egress_gateway.at_capacity` | All 32 connections are in use | Run fewer things at once, or find what holds them open |
| "That address cannot be used for a model here" in the product | The address is not on your list, or its scheme, name or port differs | Compare it with `ENSEMUS_PRIVATE_MODEL_ENDPOINTS`, then recreate `web` and `agent-worker` |
| `ENDPOINT_REFUSED` | `agent-worker` has a different list from `web` | Run `compose up -d --wait` again, with both files and the profile |
| `ADAPTER_CONNECT_FAILED` | The gateway is not running, or it could not reach the server | Read the gateway's log |
| `ADAPTER_BAD_REQUEST` | The server refused the request. Often the path or the model name is wrong | Check both against your server |
| `ADAPTER_CANCELLED` or `ADAPTER_TIMEOUT` | No answer within a minute. A model may still be loading | Load the model first, then test again |
| `ADAPTER_PARTIAL_RESPONSE` | The answer was cut off. The test allows 16 tokens, and a model that writes out its thinking first can use them all | Turn that off on your server if you can, or try another model |
| `ADAPTER_MALFORMED_RESPONSE` or `EMPTY_ANSWER` | The server answered with no text, or in a form Ensemus could not read | Check the path, then try another model |

## Turn it off

Turn the model off in the product first, so that no run is using it. Then remove both settings from `.local/ensemus.env`, and stop the gateway while the helper still names both files:

```sh
compose rm -sf local-model
```

Go back to the plain helper from [Installing with Compose](install-compose.md), and run `compose up -d --wait`, so that `web` and `agent-worker` drop the address.

## Model files in a bundle

No model files ship with Ensemus, in an image or in a bundle. The bundle builder can carry one, and refuses it without a license reference. Nobody has decided which models could be passed on, and that is a decision for the owner and for counsel. See [Third-party licenses and notices](third-party-licenses.md).

**What has run:** unit tests check that the Compose files agree with each other and that this address is accepted. This route has not been used with a real model server.
