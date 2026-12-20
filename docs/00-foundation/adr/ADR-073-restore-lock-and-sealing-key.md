# ADR-073: The restore lock in the worker, changing the sealing key, and settings that reach their service

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: what runs for a locked company, how stored secrets move to a new key, and what one login may count across companies (migration 0931).
**Date:** 2026-12-19
**Extends:** ADR-024 D5 (sealed secrets), ADR-026 (restore lock), ADR-071 D3 and D4
**Closes:** the open point in ADR-071 about the platform worker and one company's restore lock

## Context

After a restore, one company stays locked until its deletions are applied again. The web tier asked that lock and the platform worker never did, so timers could act for a company on data its people had deleted. The broker could rewrap a secret under a new key, but no command called it and each process read one key, so a leaked sealing key could not be changed. Several settings were read by the code and passed by no Compose file. One of them set up a sign-in provider for the whole deployment that no page offered.

## Decisions

**D1. The platform worker asks the same lock, before everything.** One check, built once from the store client the worker has, stands before every Activity on its queue. An Activity that is not on a short written list of exceptions waits, so a new one is covered from the day it is added. The exceptions erase, close a company that is leaving, or only write down that something stopped. The two upkeep passes ask the lock themselves and then do only what erases or expires. An answer is remembered as in the web tier: a clear one for 30 seconds, any other for 2. It fails closed. The web tier keeps its last answer when the store is silent, because people are waiting. Here nobody is, and what has been done in someone's name cannot be taken back. A locked company's Activity is tried again a minute later, and no other company waits for it.

**D2. The sealing key can be changed, with the old one kept beside it.** A worker may be given the previous private key. It opens with it and never seals with it. `ops.js sealing reseal` goes company by company over every place that holds a secret sealed to this key: the broker's own table, and the webhook signing secrets in their own rows. Each secret is one short transaction. The row is locked, opened, wrapped for the new key, opened again as it would be stored and compared, and only then written. A row that will not open is counted and left. The lock also closes a fault in the old `rotateTenant`: it wrote back what it had read earlier, so a refresh token replaced in between would have been paired with the wrong data key and lost. Each company's audit log gets an entry before anything of its own changes. The command can be stopped and run again, and ends by counting what still needs the old key.

**D3. What 0931 allows.** The platform worker's login may change the two columns that say which key wraps a webhook's secret, together and with nothing else in the row. The broker's login may ask one function which key seals how many things in each company. It answers with IDs, counts and a time, and no login can read more rows than before. Links in queued mail are not moved, because 0571 fixes a link until its message settles and then erases it. They are counted until they run out, which is 7 days at most.

**D4. Settings reach their service, empty until set.** Compose now passes the export retention, the mail relay's own certificate authority, the canary list, the two assistant limits and the deployment-wide sign-in. Every reader takes empty as unset. A file is mounted only by an optional Compose file of its own. The sign-in client secret is named only there too, so the standard set-up gives the web tier no client secret setting at all.

**D5. One button for the deployment's own sign-in.** The sign-in page shows "Continue with" and the operator's name for the provider, only when its address is set. It starts the route that was already there, on the server, with that route's own limits, origin check and cookies.

## Left open on purpose

- **The other workers do not ask the restore lock.** Mail and alerts already queued are still sent, and a run or a connector call already started goes on. Most have no access to the store that holds the ledger. Nothing new reaches them from a locked company's timers, because the platform worker starts those.
- **A store that is down for more than half a minute pauses the platform worker for every company.** That is the cost of failing closed. Work that is tried only a few times can end as failed.
- **Changing the key does not protect a copy already taken.** Whoever has the old key and an old database still opens what is in it. The old key has to be kept while any backup from before the change is kept.
- **`temporal_codec_key` still takes one key.**

## Not proven

Unit tested: the lock's memory, its failing closed, one company not stopping another, the exceptions, the passes that only erase, the new seal opening to the same value, a damaged secret left alone, the command's counting, stopping and running again, the settings' empty values, and the button. The migration, the two logins' limits and the counts across companies have tests written for CI's database. Nobody has changed the key of a running stack, locked a company on one, or signed in through a real provider.
