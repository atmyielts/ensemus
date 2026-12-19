# ADR-076: API keys that can write, and invoices settled by hand

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: what a request with a key may do and how the audit log names it (migration 0933), and what counts as proof that an invoice was paid (migration 0934).
**Date:** 2026-12-19
**Extends:** ADR-032 D3, D4 and D5 (operator commands, payments, collections), ADR-057 (API keys and webhooks) and ADR-071 (links, keys and addresses)

## Context

An API key could read one piece of work, if the other system already knew its ID. It could not find work, make any or say anything about it. A company that connects its order system needs those three. And a customer who pays by bank transfer stayed unpaid: the database accepts a payment only on a payment company's word, no command could record one, and `voidInvoice` had no caller. So collections went on to close that customer's workspace.

## Decisions

**D1. Writing is a second scope, chosen once.** Every key has `work.read`. `work.write` is added only when its maker ticks it as the key is made, and then the key acts as its maker and nobody else. Otherwise an admin could act as the owner. The service refuses any other person, the database refuses such a row (0933), and the form's server takes the maker whoever was picked, with or without JavaScript. The web tier can change nothing in a key's row but the day it is revoked, so no key is ever widened, and every key made before this only reads.

**D1a. A key for someone else shows only what both can open.** Restricted work, and restricted clients and their projects, are open only to those who own them or are named on them, whatever their role. So a key could show its maker work of a colleague that is closed to the maker. When a key's maker is not its person, every read now asks the one access rule for both, at that moment, and leaves out what either cannot open. The maker must also still be an active member, or the key answers 404 as a revoked one does. Keys made before this are held to it too. It covers roles that change later on both sides, so no role is refused when a reading key is made. The access functions take any membership of the company, and mentions and approvals already ask them about other people from this login. A person's own key is unchanged.

**D2. Four things, through the services people use.** A key can list work, read one piece, make work and comment on work. Each runs `listWorkUnits`, `createWorkUnit` or `addWorkComment` as the key's person, with the role they hold at that moment and under their row rules. The service is given a handle that stays in the transaction which checked the key, and that refuses any other person's bindings. A reading request is a read-only transaction, so PostgreSQL refuses a write by mistake. A request with a key can never make or revoke a key, whoever its person is. There is nothing under `/key/` that approves, decides, invites, changes a setting or manages an assistant, and the contract test names the four operations exactly.

**D3. A key that may not write looks like no key.** It answers 404, as a dead key, another company, hidden work and a company that is not served do. Writing needs `active` standing (ADR-071 D1). The body is read only after the key, the standing and the restore lock have passed.

**D4. The database names the key in the audit log.** `audit_events.api_key_id` is filled in from the transaction, and a rule refuses a row that names another key or leaves it out. So no service has to remember it, and the audit export has a column for it. Making and revoking a key is audited too.

**D5. Repeats are kept per key.** An `Idempotency-Key` is stored under the key's ID. It never meets one that the person, or another key of theirs, used.

**D6. Four more webhook events.** An approval asked for, someone put on work, a comment and a file. They were in the event stream already. A delivery still holds IDs only, and for these four its `data` is empty.

**D6a. A webhook's place is a time and an event's ID.** It was a time alone. Everything one transaction writes has the same time, so when more than a page of events shared one, a pass either lost the rest or read the same page for ever, depending on whether that time had microseconds. The place is now compared and kept in SQL, to the microsecond, with the ID beside it.

**D6b. A restore says when to come back.** Every API answer of `RESTORE_PENDING` carries `Retry-After`, 30 seconds, as the addresses of rules and webhooks do. It is set where `TENANT_BUSY` already was, so the key routes give what ADR-071 D2 says.

**D7. Two roles say that money came.** The operator role states one payment: organization, invoice, reference, amount, currency and day. The web tier's login then marks that payment succeeded, within ten minutes and only with exactly those facts, which a trigger reads from the payment itself. Neither can do the other's half, and no page or worker can do either. From there it is settled by the code that settles a payment company's answer, so the invoice, credits, collection case, standing, events and notices come out the same. It sends nothing to the workflow that charges.

**D8. One reference, one invoice, for every customer together.** A unique index holds a digest of the reference without spaces and capitals. The same facts given again change nothing. A statement that was not used holds no reference, so a run that stopped halfway can be run again.

**D9. The whole amount or nothing.** There are no part payments, so an amount or a currency that differs is refused, and so is an invoice with a payment under way.

**D10. Voiding has a command, an audit entry and an end.** It writes the collection case off and lifts a restriction that came only from late invoices, at once and not at the next cycle.

## Left open on purpose

- **A key's refused requests are not audited.** They never were.
- **A recorded payment cannot be undone, and nothing is refunded.** Both would need their own proof.
- **`voidInvoice` for an owner or admin stays as ADR-032 left it, with no caller.** A page for it would let a customer end their own invoice.

## Not proven

Unit tested: that a writing key is its maker's in the service and behind the form, that a key whose maker left is worth nothing, `Retry-After` on a restore, which use a key's scope allows, the handle that refuses another person, the exact list of key operations in the contract, the new audit column, what both commands refuse before they open a database, and that they log no amount or reference. Migrations 0933 and 0934 have never been run. The scopes, whom a key writes as, what a key for someone else shows as roles change and people leave, the webhook's place with 450 events of one time, the audit rule, the repeat rule, the two halves of a payment, the reference index, collections and standing have tests written for CI's database. Nobody has used a key from another system, and no real transfer has been recorded.
