---
title: Billing operations
audience: operator
area: op-run
tickets: [COMM-01, BILL-01, BILL-02, BILL-03, BILL-04, BILL-05]
modes: [cloud, byom]
status: written_untested
sources: [workers/workflow/src/ops.ts, workers/workflow/src/ops-catalog.ts, workers/workflow/src/ops-invoice.ts, workers/workflow/src/agent-composition.ts, workers/workflow/src/connector-worker.ts, workers/workflow/src/checkout-composition.ts, workers/workflow/src/payment-composition.ts, workers/workflow/src/dispatcher.ts, packages/application/src/saas/operator-catalog.ts, packages/application/src/saas/operator-invoices.ts, packages/application/src/saas/catalog.ts, packages/application/src/saas/subscriptions.ts, packages/application/src/saas/credits.ts, packages/application/src/saas/stuck.ts, packages/application/src/saas/invoices.ts, packages/application/src/saas/collections.ts, packages/application/src/saas/payments.ts, packages/application/src/saas/checkout.ts, packages/application/src/saas/checkout-callbacks.ts, packages/application/src/saas/entitlements.ts, packages/application/src/saas/entitlement-metadata.ts, packages/application/src/connections.ts, packages/application/src/webhooks.ts, packages/application/src/ai/usage.ts, packages/commercial/src/index.ts, packages/contracts/src/saas.ts, packages/saas/src/entitlements.ts, packages/saas/src/checkout.ts, packages/domain/src/ai.ts, packages/domain/src/connector.ts, packages/domain/src/webhook.ts, packages/workflows/src/billing-cycle-step.ts, packages/workflows/src/billing-cycle-workflow.ts, packages/workflows/src/billing-activities.ts, packages/workflows/src/credit-activities.ts, packages/workflows/src/tax-activities.ts, packages/workflows/src/saas-schemas.ts, packages/config/src/index.ts, packages/config/src/checkout.ts, packages/database/migrations/0500_saas_tables.sql, packages/database/migrations/0501_saas_security.sql, packages/database/migrations/0934_outside_payments.sql, infrastructure/compose/postgres/provision.sql, infrastructure/compose/compose.yaml, infrastructure/scripts/air-gap-gate.mjs, tests/integration/saas-catalog.test.ts, tests/integration/saas-checkout.test.ts, tests/integration/saas-operator-invoices.test.ts]
tests: [workers/workflow/src/ops-invoice.test.ts, packages/application/src/saas/operator-invoices.test.ts]
---

# Billing operations

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You publish prices and plans with commands on the host. A background cycle then counts use, makes invoices and follows your rules for late ones. No page in the product publishes a price.

**No real money has ever moved through it, as far as the code shows.** The automated checks use made-up prices and a stand-in for the payment company.

**A new installation cannot take a payment online.** The code for Paddle, Payme and Click is there, but one part of connecting them has no command and no page. See [Payment companies](#payment-companies).

## What is off until you turn it on

In the commands below, `compose` is the helper from [Installing with Docker Compose](install-compose.md).

| Setting | Default | What it does |
|---|---|---|
| `ENSEMUS_MODE` | `sovereign` | Billing needs `cloud` or `byom` |
| `ENSEMUS_BILLING_ENABLED` | `false` | Turns on subscriptions, the billing cycle and top-ups. With `sovereign`, `worker`, `agent-worker` and `connector-worker` stop at start with `ConfigError`, and billing pages fail |
| `ENSEMUS_CHECKOUT_PROVIDERS` | Empty | The payment companies offered to customers. Leave it empty |
| `ENSEMUS_PREPAID_HOLD_MICROCREDITS` | Not set | The credit set aside before each AI model call on a `cloud` plan. Without it, every such call is refused |

Put the first two in `.local/ensemus.env`, then run `compose up -d --wait`. Compose gives both to `web`, `worker`, `agent-worker` and, where you run it, `connector-worker`.

**The hold is not passed by any Compose file.** Only `agent-worker` reads it, so it needs an override file of your own that sets it there. It is a whole number from 1 to 1000000000000. A larger one with 13 digits lets the service start, but every call then fails. The service stops at start if billing is off. Leave it unset until your prices are published and someone has reviewed them. Until then, `cloud` organizations cannot use an AI model, even with their own key.

Without billing turned on, an organization in `cloud` or `byom` mode cannot use an AI model either.

## Step 1: Let the operator role log in

The catalog commands use their own database role, `ensemus_operator`. It is created with no login, no Compose service is given its address, and no script makes its password. Do this once:

```sh
compose exec postgres psql -U postgres -d postgres
```

```text
ALTER ROLE ensemus_operator LOGIN;
\password ensemus_operator
\q
```

`\password` prompts for the value. Use a long one made only of letters and digits, such as the output of `openssl rand -hex 24`.

Make a private folder, and put one line in `.local/operator/db_operator_url`:

```sh
mkdir -p .local/operator
chmod 700 .local/operator
```

```text
postgres://ensemus_operator:REPLACE_WITH_THE_PASSWORD@postgres:5432/ensemus
```

Set that file, and each input file you put beside it, to mode `644`, so the container can read it. The folder keeps other people on the host out. Whoever holds this file can change prices for every customer, so keep it with one or two people.

## Step 2: Define a helper

```sh
catalog() {
  compose run --rm --no-deps -T \
    -v "$PWD/.local/operator/db_operator_url:/operator/db_operator_url:ro" \
    -v "$PWD/.local/operator/$2:/operator/input.json:ro" \
    -e DATABASE_URL_OPERATOR_FILE=/operator/db_operator_url \
    worker node dist/ops.js catalog "$1" --file /operator/input.json
}
```

Run it from the repository folder, with a command and the name of a file in `.local/operator`. For example, `catalog draft-rate-card rate-card.json`.

**Success looks like this:** a line holding `catalog.completed`, with `tableRef` naming what was made, such as `rate_card:` and its ID, and exit status 0. Keep the ID: no command lists them. The output never shows an amount.

## Step 3: Publish the catalog

Run the commands in this order.

| Order | Command | What it does |
|---|---|---|
| 1 | `draft-rate-card` | Writes what AI use costs in credits, and the top-ups on offer. For `cloud` plans only |
| 2 | `approve-rate-card` | Publishes it from a date you give |
| 3 | `publish-tax-treatment` | Says how tax is handled in one country or region. It publishes at once |
| 4 | `publish-collection-policy` | Says what happens to a late invoice. It publishes at once |
| 5 | `draft-plan` | Writes a plan |
| 6 | `approve-plan` | Publishes it. Customers of that mode can then see it and start it |

**Publish the collection rules before the first subscription.** Each subscription keeps the rules that were current when it started. Rules you publish later do not reach it, and one that started with none has none.

**Who approves.** The code does not check that a second person approves. Each file carries an `operatorRef`, which is any reference you choose, and it is recorded with the action. If you want two people, make that your own rule.

**Published rows never change.** A correction is a new draft, then a new approval. Approving it retires the version before it.

### Amounts in the files

Every amount is a whole number in quotes. Money is in millionths of the currency's main unit, and credits are in millionths of a credit. The examples hold words where an amount belongs, and the command refuses them until you replace them. An unknown field is refused, and so is a missing one.

### The rate card

```json
{
  "operatorRef": "change-1042",
  "code": "standard",
  "currency": "USD",
  "minorUnitExponent": 2,
  "lines": [
    { "meter": "model_input_tokens", "unit": "token", "microcreditsPerUnit": "REPLACE_WITH_MICROCREDITS" },
    { "meter": "model_output_tokens", "unit": "token", "microcreditsPerUnit": "REPLACE_WITH_MICROCREDITS" }
  ],
  "topUpOffers": [
    { "code": "small", "microcredits": "REPLACE_WITH_MICROCREDITS", "priceMicros": "REPLACE_WITH_MICROS" }
  ]
}
```

- `minorUnitExponent` is the number of digits after the decimal point in that currency, from 0 to 4.
- Keep both lines, with these exact names and the unit `token`. They are what the product records for billable use. `draft-rate-card` accepts a card without one of them, but `approve-rate-card` refuses it with `RATE_CARD_NOT_APPROVED`. A draft cannot be edited, so correct the file, draft it again and approve the new ID.
- `topUpOffers` can be an empty list, but it has to be there.

To approve it, put the ID from the first command in this file:

```json
{
  "operatorRef": "change-1042",
  "rateCardId": "00000000-0000-4000-8000-000000000001",
  "effectiveFrom": "2026-01-01T00:00:00Z"
}
```

**Approving a new version of a card stops new subscriptions on every plan that uses the old one.** The old card is retired at once, even if the new date is in the future. Choose a date that has passed, then draft and approve new plan versions straight away. Customers who already subscribe keep the old card.

### Tax for a place

```json
{
  "operatorRef": "change-1042",
  "countryCode": "UZ",
  "regionCode": "",
  "treatment": "not_collected",
  "adviserRef": "adviser-note-7"
}
```

- `treatment` is `not_collected` or `provider_computed`. The second asks Paddle for the tax, through `connector-worker`. Without Paddle, those invoices stay drafts. If `connector-worker` is not running, each cycle waits 10 minutes for it, records the invoice as stuck and goes on. Use `not_collected` only where your adviser says so.
- `regionCode` is empty for a whole country. A region's own entry wins over its country's.
- `adviserRef` names the advice you rely on. The product makes no tax decision of its own.

Publish one for every place you have a customer. Without it, no invoice can be issued there.

### Late invoices

```json
{
  "operatorRef": "change-1042",
  "termsRef": "terms-version-1",
  "steps": [
    { "afterDays": 1, "action": "notify" },
    { "afterDays": 14, "action": "read_only" }
  ]
}
```

The days are only an example, and they count from the due date. There can be 1 to 32 steps. They are taken in the order you write them, so write them in order of days.

| Action | What it does |
|---|---|
| `notify` | Tells the organization's owners |
| `read_only` | Nobody can change anything, and assistants stop |
| `suspend` | Closes the workspace, apart from billing, support and export |
| `retry` | Asks a connected payment company to charge again |

**Do not use `retry`.** Nothing in this release connects a company that can charge a saved card. The case stops at that step, and no later step is ever taken.

### The plan

```json
{
  "operatorRef": "change-1042",
  "planCode": "team",
  "displayName": "Team",
  "commercialMode": "cloud",
  "currency": "USD",
  "billingInterval": "month",
  "paymentTermsDays": 14,
  "minorUnitExponent": 2,
  "platformFeeMicros": "REPLACE_WITH_MICROS",
  "includedMicrocredits": "REPLACE_WITH_MICROCREDITS",
  "rateCardId": "00000000-0000-4000-8000-000000000001",
  "overagePolicy": "explicit_top_up",
  "features": ["agent.run", "model.call"],
  "maxActiveMembers": 25
}
```

- `billingInterval` is `month` or `year`.
- `overagePolicy` is `pause` or `explicit_top_up`. Only the second lets a customer buy credits.
- `maxActiveMembers` is a whole number, or `null` for no limit.
- A `cloud` plan needs an approved rate card with both lines, the same currency and the same `minorUnitExponent`.
- A `byom` plan has `null` for `includedMicrocredits`, `rateCardId` and `overagePolicy`.
- `displayName` and `commercialMode` belong to the `planCode` for good. To change either, use a new code.

The code checks four names in `features`: `skill_catalog`, `marketplace`, `sandbox` and `federation.cross_org`. Each also has to be switched on for the server. `agent.run` and `model.call` are only shown to the customer. A name with a spelling mistake is accepted and does nothing.

To approve it, send `operatorRef` and `planVersionId`. The same ID opens a customer's workspace: see [Opening a customer workspace, and suspension](provisioning-and-suspension.md).

## What happens by itself

Starting a subscription starts a cycle for that organization, about once an hour. Each time, in this order, it:

1. Counts new AI use and takes it from the credits, on a `cloud` plan. Use from after a period ended is counted once step 2 has started the next one.
2. Closes each period that has ended, drafts its invoice, and starts the next period or ends the subscription.
3. Works out the tax and issues the drafts. An invoice gets its number and due date, and owners are told. One with nothing to pay is marked paid at once.
4. Follows the collection rules for plan invoices that are late. An unpaid top-up is never followed up.

**What cannot be done is recorded, and the rest of the cycle goes on.** One invoice that cannot be issued holds back no other invoice and no collection step. It is tried again each hour. A step that keeps failing is given up after a few tries, and recorded too. Only when nothing can be recorded, such as with the database down, does the cycle end early. The next one starts within the hour.

One thing does hold back another: a period that is refused stays open, and the next period of that customer starts only after it. So their plan is not invoiced again until you settle the reason.

Collection waits while a payment is under way or unclear. When every late plan invoice is paid, a restriction that came from these rules is lifted. One you made yourself stays.

Nothing stops a customer from adding more people than the plan allows. The count is checked each time a new period starts, and an organization over its limit becomes read-only then. Only `tenant resume` opens it again, and the next period closes it again if it is still over.

## What to check

These only read, and they show no names. Run them each day at first.

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select p.code, v.version, v.status, v.id, v.rate_card_id from billing.plan_versions v join billing.plans p on p.id = v.plan_id order by p.code, v.version"
compose exec postgres psql -U postgres -d ensemus -c \
  "select organization_id, starts_at, ends_at from billing.billing_periods where status = 'open' and ends_at < now() - interval '2 hours'"
compose exec postgres psql -U postgres -d ensemus -c \
  "select status, kind, count(*) from billing.invoices group by status, kind"
compose exec postgres psql -U postgres -d ensemus -c \
  "select organization_id, action, target_ref, safe_reason, occurred_at from governance.audit_events where action in ('billing.invoice_refused', 'billing.usage_unpriced', 'billing.cycle_blocked', 'billing.collection_blocked', 'payment.flagged') order by occurred_at desc limit 20"
compose exec postgres psql -U postgres -d ensemus -c \
  "select u.organization_id, u.meter, count(*), min(u.created_at) from platform.usage_ledger u where u.billable and u.created_at < now() - interval '2 hours' and not exists (select 1 from billing.credit_ledger c where c.organization_id = u.organization_id and c.idempotency_key = 'usage:' || u.id::text) group by 1, 2"
compose exec postgres psql -U postgres -d ensemus -c \
  "select action, target_ref, operator_ref, occurred_at from billing.operator_actions order by occurred_at desc limit 20"
```

**The second one should show no rows.** A row is a period that ended more than two hours ago and has no invoice. A draft plan invoice that stays a draft needs you too. **The fourth gives the reason**, and `target_ref` says what is stuck: a period, an invoice, or the whole organization. A period or an invoice gets one row for each reason, at the time it first happened, and an organization can get one a day. So an old row can be settled already: the second and third show what still is not.

**The fifth should show no rows either.** It counts the use of `cloud` customers that has not been taken from their credits.

Each refusal is also in the logs each hour: `billing.period_refused`, `billing.invoice_refused`, `billing.usage_unpriced` and `billing.cycle_blocked` in `worker`, and `billing.tax_refused` in `connector-worker`.

| Reason | What to do |
|---|---|
| `PREREQUISITES_INCOMPLETE` | The customer has not filled in their billing details. Ask them to |
| `TAX_TREATMENT_MISSING` | Publish the tax treatment for that place |
| `TAX_PROVIDER_NOT_CONFIGURED` | The place is set to `provider_computed`, and Paddle is not connected |
| `TAX_PROVIDER_UNAVAILABLE` | Paddle did not answer, or the billing details changed meanwhile. It is asked again each hour |
| `CONNECTOR_WORKER_UNAVAILABLE` | The place is set to `provider_computed` and `connector-worker` is not running. Start it |
| `METER_NOT_PRICED`, `UNIT_MISMATCH` | The rate card lacks one of its two lines, or has another unit in it. That use is not taken from the credits. `approve-rate-card` refuses such a card now, so this one was published before that. No command repairs it |
| `RATE_CARD_NOT_APPROVED` | On a period, the same fault, or a card dated to start after the period did. It gets no invoice, and no command repairs that. Both are refused now: the first when the card is approved, the second when a customer moves to the plan |
| `RATE_CARD_NOT_EFFECTIVE` | On use, the card was dated to start after the period did. That use is not taken from the credits |
| `BILLING_PERIOD_MISSING` | Use from a time no period covers. Usually the period before it is stuck, so settle that one, and the use is counted in the next cycle |
| `CORRECTED_USAGE_UNPRICED` | A correction of use that was never taken from the credits. Settle the reason for that use |
| `PROCESSOR_NOT_CONFIGURED` | The collection rules hold a `retry` step. Follow this invoice up yourself |
| A code that ends in `_STEP_FAILED` | That step failed five times, or three for tax. The `worker` or `connector-worker` log says why |

The period, the draft or the use stays and is tried again. If there is a row or a lasting draft and no reason anywhere, the cycle is not running: see [Workers and workflows](workers-and-workflows.md).

**After an upgrade from a version that did not record these,** a cycle that was already waiting for `connector-worker` goes on waiting, and no new one starts for that customer. Start `connector-worker`, or list the cycles still running and end that one. The next starts within the hour:

```sh
compose run --rm --no-deps --entrypoint temporal \
  -e TEMPORAL_ADDRESS=passthrough:///temporal:7233 \
  temporal-namespace workflow list --namespace default --query "WorkflowType='billingCycleWorkflow' and ExecutionStatus='Running'"
compose run --rm --no-deps --entrypoint temporal \
  -e TEMPORAL_ADDRESS=passthrough:///temporal:7233 \
  temporal-namespace workflow terminate --namespace default --workflow-id REPLACE_WITH_THE_WORKFLOW_ID
```

## Check a model provider's bill

`enter-provider-bill` records a bill you received. `reconcile-provider-bill` sets it against what the product recorded for billable use of that provider in the same dates.

```json
{
  "operatorRef": "change-1042",
  "providerKind": "REPLACE_WITH_PROVIDER_KIND",
  "periodStart": "2026-01-01T00:00:00Z",
  "periodEnd": "2026-02-01T00:00:00Z",
  "currency": "USD",
  "amountMicros": "REPLACE_WITH_MICROS",
  "sourceRef": "bill-reference"
}
```

`providerKind` is the product's own name for the provider: `openai_hosted`, `anthropic_hosted`, `openai_compatible`, `local_openai_compatible`, `gemini_hosted`, `azure_openai`, `bedrock_hosted`, `cohere_hosted` or `voyage_hosted`. A wrong name is accepted and compared with zero.

**Enter only bills in US dollars.** The product records cost in US dollars, and it neither converts nor checks the bill's currency.

For the second command, send `operatorRef`, `providerBillId` and `decision`, which is `null`, `reconciled` or `disputed`. Start with `null`. It logs `catalog.compared` and does not print the difference, so read it from the database:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select id, status, amount_micros, ledger_cost_micros, difference_micros from billing.provider_bills order by created_at"
```

It exits with 0 only for `reconciled`. With `null` or `disputed` it exits with 1, which here means there is still something to settle.

## Payment companies

| Company | Invoices it can take | How it is meant to work |
|---|---|---|
| Payme | Uzbek so'm | The customer pays on its page, and it calls this server |
| Click | Uzbek so'm | The customer pays on its page, and it calls this server |
| Paddle | US dollars and euros | The same. It also works out the tax |

**You cannot finish connecting any of them today.** Each needs a connection and a receiving address, held by an organization of your own, so the server can tell a real message from a false one. The product's own page for connections refuses these types, and no operator command makes them.

**So leave `ENSEMUS_CHECKOUT_PROVIDERS` empty.** If you name Payme or Click, customers are offered a button and could send money, but the server cannot confirm the payment and the invoice stays unpaid. While that checkout is open, collection for the invoice waits as well. Do not put a real merchant account behind any of the three.

These settings belong to the same unfinished part, so leave them unset too:

- `ENSEMUS_BILLING_ORGANIZATION_ID`, the organization that would hold the receiving addresses.
- `ENSEMUS_PAYMENT_PROCESSOR`, a name for charging without the customer present. No real company stands behind it.
- The settings that start with `ENSEMUS_PAYME_`, `ENSEMUS_CLICK_` and `ENSEMUS_PADDLE_`.

Until this is finished, customers see that an invoice cannot be paid online, and they ask you how to pay.

## Settle an invoice by hand

Use this when a customer pays you another way, such as by bank transfer, or when an invoice should not be paid at all. **These commands move no money.** They record what you say happened, so look at the bank account first.

Both need the operator role from [step 1](#step-1-let-the-operator-role-log-in) and the web tier's own login, `db_app_url`. The worker's login is refused.

```sh
invoice() {
  compose run --rm --no-deps -T \
    -v "$PWD/.local/operator/db_operator_url:/operator/db_operator_url:ro" \
    -v "$PWD/.local/secrets/db_app_url:/operator/db_app_url:ro" \
    -v "$PWD/.local/operator/$2:/operator/input.json:ro" \
    -e DATABASE_URL_OPERATOR_FILE=/operator/db_operator_url \
    -e DATABASE_URL_APP_FILE=/operator/db_app_url \
    worker node dist/ops.js invoice "$1" --file /operator/input.json
}
```

Find the invoice by the number the customer gives you. Numbers start again for each organization, so check the organization too:

```sh
compose exec postgres psql -U postgres -d ensemus -c \
  "select organization_id, id, status, total_micros, currency, due_at from billing.invoices where invoice_number = 1"
```

### A payment you received

```json
{
  "operatorRef": "change-1042",
  "organizationId": "00000000-0000-4000-8000-000000000001",
  "invoiceId": "00000000-0000-4000-8000-000000000002",
  "reference": "REPLACE_WITH_THE_BANK_REFERENCE",
  "amountMicros": "REPLACE_WITH_MICROS",
  "currency": "USD",
  "receivedOn": "2026-01-15"
}
```

Run `invoice record-payment payment.json`. Every field is needed.

- `reference` is what the bank calls this one transfer. It can settle one invoice, for all your customers together, whatever spaces or capitals you type. A word such as `cash` would work only once.
- `amountMicros` and `currency` have to be exactly what the invoice asks for. There are no part payments. If a customer paid less, more or in another currency, settle that with them first.
- `receivedOn` is the day the money came.

**Success looks like this:** a line holding `invoice.payment_recorded` with `RECORDED`, and exit status 0. The invoice is paid, its owners are told, and a top-up gives its credits. Its collection ends, and a restriction that came from late invoices is lifted once no plan invoice is late. Run the same file again and you get `UNCHANGED`. Nothing is recorded twice.

**A recorded payment cannot be taken back.** No command undoes one, so check the file before you run it.

### An invoice nobody should pay

```json
{
  "operatorRef": "change-1042",
  "organizationId": "00000000-0000-4000-8000-000000000001",
  "invoiceId": "00000000-0000-4000-8000-000000000002",
  "reasonCode": "ISSUED_IN_ERROR"
}
```

Run `invoice void void.json`. `reasonCode` is your own code in capital letters, digits and `_`. It is kept in the customer's audit log, so do not put a name in it.

**Success looks like this:** `invoice.voided` with `VOIDED`, and exit status 0. The invoice stays in the customer's list as void. Its collection case is written off, and a restriction is lifted in the same way as for a payment. No new invoice is made for that period, and a paid invoice cannot be voided.

Each command is kept in `billing.operator_actions` with your `operatorRef`, and in the customer's own audit log as `payment.recorded_outside` or `invoice.voided`.

## When a command refuses

| What you see | Exit | What it means |
|---|---|---|
| `ops.refused` with `NOT_AN_AREA` | 2 | The first word after `ops.js` is not a known area |
| `catalog.refused` with `INVALID_COMMAND_OR_CONFIGURATION` | 2 | The command, the file or an amount is not valid, or the database address is missing. Nothing was opened |
| `catalog.refused` with `28P01` or `28000` | 2 | Wrong password, or the role still cannot log in |
| `catalog.refused` with `42501` | 2 | The address is for another role. Use `ensemus_operator` |
| `catalog.refused` with `NOT_FOUND` | 2 | No row has that ID |
| `catalog.refused` with `INVALID_STATE` | 2 | It is already approved or retired |
| `catalog.refused` with `RATE_CARD_NOT_APPROVED` | 2 | The card lacks one of its two lines or has another unit in it, is not the approved version, or differs from the plan in currency or digits. A `cloud` plan with no card, credits or overage rule gets this too |
| `catalog.refused` with `PLAN_NOT_AVAILABLE` | 2 | A `byom` plan has credits, a card or an overage rule |
| `catalog.refused` with `INVALID_INPUT` | 2 | The plan code exists with another name or mode, no rate card has that `rateCardId`, or a value is out of range |
| `catalog.refused` with `VERSION_CONFLICT` | 2 | The row exists already |
| `catalog.failed` | 1 | Something else, such as no database. Check before you run it again |
| `invoice.refused` with `INVALID_COMMAND_OR_CONFIGURATION` | 2 | The command, the file or an amount is not valid, or a database address is missing. Nothing was opened |
| `invoice.refused` with `28P01`, `28000` or `42501` | 2 | As for `catalog`, and `DATABASE_URL_APP` has to be the web tier's login |
| `invoice.refused` with `NOT_FOUND` | 2 | That organization has no such invoice |
| `invoice.refused` with `PAYMENT_DOES_NOT_MATCH` | 2 | The amount or the currency is not what the invoice asks for |
| `invoice.refused` with `PAYMENT_REFERENCE_USED` | 2 | This reference has settled an invoice already |
| `invoice.refused` with `PAYMENT_UNDER_WAY` | 2 | A payment for this invoice has started and has no result yet, such as an open payment page. Wait until it ends |
| `invoice.refused` with `INVOICE_NOT_PAYABLE` | 2 | It is still a draft, or it is paid or void already |
| `invoice.refused` with `INVALID_INPUT` | 2 | The day is in the future, or a value is out of range |
| `invoice.failed` with `EN803` | 1 | The database had no fresh statement from the operator role. Use the web tier's login, and run it again |
| `invoice.failed` with another code | 1 | Something else, such as no database. You can run the same file again |

## What is not there

- No command takes a part of an invoice as paid, or undoes a payment you recorded.
- No command or page refunds a payment. Give the money back outside the product.
- No command withdraws a plan. You can only replace it with a new version.
- No command moves an existing subscription to new collection rules.
- No card is saved, and no invoice is charged by itself.
- The product does not give tax advice, and no tax rate is built in.

**Until you record a payment, the invoice stays open and the collection rules still run.** So record it on the day you see it.
