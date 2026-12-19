# ADR-071: Links, keys and addresses that need no sign-in

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: who is refused without a session, what a restore revokes, how webhook signing secrets are kept, and what the webhook sender may reach (migration 0919).
**Date:** 2026-12-19
**Extends:** ADR-026 (restore lock), ADR-032 D5 (standing), ADR-053, ADR-054, ADR-057 and ADR-065
**Replaces:** the plain signing secret in ADR-057 D2, and the open question at the end of ADR-057 D4

## Context

Four ways in need no sign-in: a client portal link, an API key, a rule's web address and a shared inbox's address. Each finds its company from a secret. They skipped two checks every signed-in request meets: the company's standing, and the restore lock. So a suspended company's links went on working. A restore also brought back links and keys that someone had revoked after the backup. Webhook signing secrets were kept as plain text, and the webhook sender looked a name up once to check it and again to connect.

## Decisions

**D1. The same standing as a person.** Once a secret has named its company, and before anything else is read, that company's standing is checked in the same transaction. Reading (a portal page, an API key) needs `active` or `read_only`. Writing (a client's comment, a rule call, mail to an inbox) needs `active`. Anything else, including a standing this release does not know, answers exactly as a dead secret does.

**D2. The same restore lock as a person.** The company is found first, in a short transaction that ends before the lock is asked, so no request holds one connection while it waits for another. A rule's address, an inbox's address and a live API key answer 503 with Retry-After while the company is being restored, so a sender tries again and no mail is lost. A portal page answers as a dead link, because a client is told nothing about the company. Only someone holding a live secret can see the 503.

**D3. A company's automation waits with it.** Rules, inbox sorting, Telegram commands, digests and webhooks run only while the company is `active`, since they act in its people's names and those people are locked out. What is due stays in its rows for the first pass after it is resumed. One job goes on until the company is deleted: erasing what a person asked an assistant to forget.

**D4. Signing secrets are sealed.** A webhook's secret is sealed to the workers' public key, bound to its company, its subscription and this use, and kept in that subscription's row. The web tier can seal and never open. The platform worker reads the sealed parts, and reads the private key only when the operator has turned outgoing webhooks on. If it cannot open one, it pauses that webhook with the reason and leaves its deliveries waiting. SQL has no key, so 0919 cannot seal what is there: it drops every plain secret and pauses its webhook until an admin adds it again. Secrets from before 0919 should be treated as exposed, in backups too.

**D5. The sender connects only to what it checked.** The name is looked up once. If any address is not public, nothing is sent. The connection is given those checked addresses and never looks the name up again, while TLS is still checked against the real name. For IPv6, only the public range is allowed, less the parts that carry an IPv4 address inside them, so no form of an internal IPv4 address passes.

**D6. A restore closes all of them.** Beginning a restore revokes every portal link and API key, and pauses every rule that has a web address, every shared inbox and every webhook, in the same transaction that closes sign-in. The restored database cannot know which were revoked after the backup, so all of them go, as invitations and SCIM tokens already do. A paused one keeps its address and is turned on again by hand. `work.close_restored_doors` can only revoke or pause, only the offline migrator can run it, and only for the restore in progress.

## Left open on purpose

- **Callbacks from connected providers and directory sync (SCIM) do not check standing.** A payment result is lost for good if it is refused, and directory sync is what takes access from someone who left. Both check their own secret.
- **Mail sent to a suspended company's inbox is refused, not kept.** Keeping it would mean taking in new data for a company that is closed.
- **The platform worker does not check one company's restore lock.** It never has, for any of its jobs. After D6 nothing that a link or an address starts is still on, but a rule on a timer, or one that watches work, runs for a company whose deletions are not yet reapplied. Closed by ADR-073 D1.
- **A public address that belongs to the deployment's own network looks public.** The operator's firewall has to cover that.

## Not proven

Unit tested: which standing allows what, the pass waiting, the address ranges, and the sender over a real TLS connection on one machine, including a wrong certificate, a redirect, and a name that answers differently the second time. The standing checks, the restore lock, the sealed secret and `work.close_restored_doors` have tests written for CI's database. A real restore with live links, and a real receiver, have not been run.
