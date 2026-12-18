# ADR-057: API keys and outgoing webhooks

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a second way to reach work without a session, a sender that calls addresses companies choose, and secrets at rest (migration 0905). The OpenAPI contract test now allows an API key on `/key/` reads only.
**Date:** 2026-12-18
**Extends:** ADR-027 D4 (public callbacks), ADR-038 (egress)

## Context

Companies connect Ensemus to their own order, accounting and chat systems. Those systems need to read a piece of work and to hear when something changes, without a person signed in. Until now the API took only a browser session.

## Decisions

**D1. An API key reads work as one member, and nothing else.** An owner or admin makes a key for a member, optionally with an end date. It looks like `ens_<id>_<secret>`, is shown once, and only the secret's SHA-256 is kept. A request binds the key's ID and hash; a policy lets that transaction find its one live key; the tenant and the member come from the key's row, and the member must still be active. The only operation is `GET /api/v1/key/organizations/{organization_id}/work-units/{work_unit_id}`, returning the title, status and dates of work the member may read now. A missing, revoked or expired key, another company and unreadable work all answer the same 404. Its one scope is `work.read`; writing is not offered. At most 10 live keys per company.

**D2. Webhooks send IDs only, signed.** An owner or admin subscribes an https address to any of `work.created`, `work.transitioned`, `work.owner_changed` and `approval.resolved`. Each delivery carries the event ID, type, company, subject ID, time and, for a status change or an approval, the from/to status or outcome; never a title or any content. The receiver reads details with an API key. Each is signed `t=<unix seconds>,v1=<HMAC-SHA256 of "t.body">` with the subscription's signing secret, which is shown once and readable afterwards only by the platform worker (a column grant to `ensemus_worker` alone).

**D3. Delivered by the platform worker, from the company's own events.** In the per-tenant automation pass, each subscription reads the company's domain events after its own place, writes one delivery per event (once, by a unique key) and moves on; a paused subscription starts again from the moment it is turned back on. Deliveries are tried up to five times, one, four, nine and sixteen minutes apart; a subscription with 20 deliveries given up in one pass is paused with a reason.

**D4. Sending outside is the operator's choice, behind address checks.** Nothing is sent unless the operator sets `ENSEMUS_OUTGOING_WEBHOOKS=on` for the platform worker; until then deliveries wait. Addresses must be https on port 443 with a public name, no IP literal and no internal suffix, in code and in the database. Before each send the worker resolves the name and refuses it if any address is private, loopback, link-local, carrier-grade or multicast, never follows a redirect, and gives up after ten seconds. The name could resolve differently between that check and the connection; a deployment that needs to close that gap routes the worker through an egress proxy (ADR-038), which is the reviewer's call.

**D5. Documented.** The key operation, the `apiKey` bearer scheme and the delivery body (`WebhookDelivery`, under OpenAPI 3.1 `webhooks`) are in `docs/specifications/openapi.yaml`, and the generated contracts are updated. The contract test now allows the bearer scheme only on GET operations under `/key/`, and the session cookie everywhere else.

## Not proven

Written and unit tested where it is pure: address rules, private ranges, delivery bodies, signatures, retries, key format and the sender's checks with a fake network. The key lookup against a real database (including whether a web login with a key's member passes every rule on work), the worker's delivery pass, and a real receiver have not been run. The database test is written for CI's run.
