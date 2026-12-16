# ADR-039: Worker database roles

**Status:** Proposed, awaiting outside security review. FLAGGED FOR HUMAN SECURITY REVIEW: migrations `0700_worker_login_roles`, `0701_worker_role_narrowing`, every later migration that cites this ADR, and `0844_service_identity_security`. Nobody outside the project has reviewed them. `0844` had not been run against a database when this was written.
**Date:** 2026-12-16. The decisions it records were built in November 2026.
**Deciders:** Project owner; security owner for D1 to D4. Not yet decided by either.
**Builds on:** ADR-024 D4 (row-level security), ADR-028 (the agent role), ADR-038 "Known gaps".

> **This was reconstructed.** Migrations `0700` onward and several comments cited ADR-039, and no such file existed. D1 to D3 below are read back from those migrations, the provisioning scripts, the Compose files and the tests, and say what the code does. Where the code gives no reason, this says none. If an original turns up, compare the two before relying on either. D4 is new, and answers a finding of the RC2 source review.

## Context

Until `0700`, the web tier and the workers all logged in to PostgreSQL as `ensemus_app`. Only the agent worker had its own login, `ensemus_agent`.

Row-level policies told a worker from a person by `app.actor_type`. That is a setting, and a session sets it for itself. So the rules that let "a service" do more than a person trusted the caller's own word. Code running in the web tier could bind `service`, name any organization, and pass them. ADR-038 recorded this for suite reads: the web tier could act as the connector worker.

Nothing in the product did that. The point is what a fault would be worth: with one shared login, a single injection in the web tier was worth everything any worker may do.

## Decisions

| # | Decision |
|---|---|
| **D1** | Each worker logs in as itself, as a member of `ensemus_app` and of nothing else. |
| **D2** | A rule that only one worker should pass asks for that worker's login, not for the actor type. |
| **D3** | Where a rule moved to one worker, `ensemus_app` gives up the grant behind it, so the web tier has nothing left to claim. |
| **D4** | A service is a worker's login everywhere. The one test the older rules share asks for it too. |

### D1. One login for each worker

| Login | Used by |
|---|---|
| `ensemus_app` | The web tier |
| `ensemus_worker` | The platform, federation and sandbox workers, and the commands that run in the platform worker's image |
| `ensemus_connector` | The connector worker |
| `ensemus_knowledge` | The knowledge worker |
| `ensemus_agent` | The agent worker, from ADR-028 |

- `upgrade-roles-workers.sql` creates the three new ones, because the migrator cannot create a role. Each may log in and inherit, and has no other attribute. `0700` checks this and refuses to run otherwise.
- Membership means every grant and policy `TO ensemus_app` reaches a worker unchanged.
- `0700` rewrote every installed function and policy that compared the caller with `ensemus_app`, to ask `app.tier_session_user()` or `app.tier_current_user()`. Those answer `ensemus_app` for the three worker logins and the real name for anyone else. So a check decided exactly what it had before. A final step refuses the migration if any raw comparison is left.
- A migration after `0700` uses those two functions wherever it compares with `ensemus_app`. `tests/unit/worker-login-roles.test.ts` fails one that does not, and lists the few that mean the web tier's own login on purpose.
- The platform, connector and knowledge workers, and several of the commands, call `assertLoginRole` and stop at the start under another login.

### D2. Rules for one worker name its login

`0701` did this for suite reads and for the two changes to a connection that only the connector worker's consent exchange makes. Later migrations follow it for business records, work and review text, object migrations, simulations, sandbox runs, skills, marketplace installs and archives. `0738` adds `app.is_web_login()` for the reverse: a rule for a person, at the web tier, and for no worker acting in their name.

`session_user` is the login itself. `SET ROLE` does not change it, so a worker that takes another role is still that worker.

### D3. The web tier gives up what moved

`ensemus_app` lost every grant on `integrations.suite_reads` (`0701`). Only the connector and agent logins hold them now. `work.held_review_artifact_ids` is granted to `ensemus_worker` alone (`0751`).

### D4. A service is a worker's login (`0844`)

**The gap.** D2 reached only rules written or rewritten after `0700`. The original knowledge, client and provenance rules, and the purge, erasure and archive rules after them, ask `knowledge.is_service_actor()`. It read two settings and nothing else. From the web tier's login, a session that called itself a service could read every document, passage, client and project in any organization it named, and could skip the checks on who may share a source.

**How it was closed.** `knowledge.is_service_actor()` now also asks that the login is one of the four worker logins, or `ensemus_eraser`, which deletes as a service in the last step of offboarding.

- Every rule that asks it does so to allow something. None asks it to refuse. So asking for more can only close, and a unit test reads the migrations to keep that true.
- It closes every rule that asks it, and any written later. Rewriting each rule would have had to find them all.
- Nine policies on seven tables compared the setting themselves, without the function: on object types and migrations, process runs, model jobs and record purges. `0844` makes them ask it, then refuses to finish if one is left in those schemas.

**Where the web tier still builds a service context.** It has no person to name in these, and none reaches a rule that asks the function:

| Where | What it does | Outcome |
|---|---|---|
| A webhook arriving (`withWebhookEndpointTx`) | Stores the bytes and an event, and reads a stored answer back for a payment provider | Stays. It touches its own delivery and nothing a person wrote |
| A company sign-in (`withSsoProviderTx`) | Finds, links or adds one membership | Stays. Its own guards name the tables |
| A SCIM call (`withScimTokenTx`) | Lists, disables or restores a membership | Stays, with one part moved. Closing the reviews that waited on the person is now the platform worker's, in the tenant's upkeep pass. The web tier had in fact been unable to see those reviews since `0741` |
| Asking to leave, or changing one's mind (`offboarding.ts`) | Passes a service context to a function, inside the owner's own transaction | Stays. The database sees the owner throughout |

Two more were checked because the review named them:

- **Erasure.** `0771` asked for the web tier's login acting as a service, which the command that erases never holds. It asks for `ensemus_worker` now, and the command refuses to start under another login.
- **Artifact provenance.** The code that builds a service context there refuses a person, and runs only in the platform and agent workers. Nothing had to move.

## Known gaps for the outside review

- **The list of logins is in the function's text.** A new worker with a login of its own gets nothing from these rules until a migration adds it. That fails closed.
- **Some triggers still compare the setting by itself:** `ai.guard_model_call`, `ai.guard_model_job_change`, `ai.guard_model_job_request`, `objects.guard_migration_progress`, `objects.guard_record_write`, `studio.guard_process_run` and `studio.guard_process_step`. They sit behind policies, most of which D4 closed. They were left as they are, and a reviewer should confirm that no path reaches one first.
- **Workers share one broad role.** Apart from the rules D2 names, any worker login may do what any other may. Splitting `ensemus_app` itself is not proposed here.
- **A worker can still act for any organization.** It binds the one its task names. Row-level security keeps a transaction to one tenant, and does not check that it is the right one.
- **The web tier can still name any organization and person** within the rules for people, because it is what authenticates them. D4 limits what a fault there is worth, and does not remove it.

## Consequences

- A fault in the web tier no longer carries the workers' authority over documents, clients, purges and archives.
- A suite that plays both a person and a service with one connection opens `openTieredAppDatabase`, which sends each to the login that does that work in the product.
- The password and URL for each login are separate mounted secrets. Losing one worker's does not give away another's.
- Upgrading runs the role provisioning job before the migrations. `0700` says so if it has not run.
