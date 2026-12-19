# ADR-074: Checking an assistant with its skills, and a company's limits for assistants

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: what the checks before publishing cover, who may write a company's policy (migration 0932), and what a change of it does to a run already going.
**Date:** 2026-12-19
**Extends:** ADR-028 (checks before publishing, delegation, question 10)

## Context

An assistant is published only after checks on a real model. Those checks sent its objective and instructions but not the text of its skills, which a real run does send, so a skill could change an assistant after it had passed. Separately, `governance.policy_bundles` could hold a company's limits for assistants, but nothing in the product wrote it. No company could tighten them, and an assistant that hands work on could never be published, because the depth allowed was 0. The table also accepted a write from any login of the application tier.

## Decisions

**D1. The checks send what a run sends.** One function reads the exact versions the spec names, verifies their signature and bytes, and gives the same text to a run and to a check. The same compiler puts it in the same place, with the same trust marking and size limits. It is read again on each turn, as in a run. If a skill cannot be used, the checks stop and say why.

**D2. The report names the skills.** It carries each skill's version and digest, in the spec's order. The worker will not sign a report that does not match the assistant it was asked about, and publishing compares it again with the spec and with the digests it reads in its own transaction. A report without them, or with others, publishes nothing. An assistant with no skills needs no new field, and one already published is not checked again.

**D3. The pages name the skills too.** A draft, its rehearsal and its review show which skills the assistant will have, and say that a rehearsal does not read them, because no model takes part.

**D4. Only an owner sets limits.** The service checks the role again in its transaction and asks for a recent second factor. A change is a new version with an audit entry, and a page that was open too long is refused. There is no API route. Every field must be within the platform's own ceiling, and the depth is at most 5. Whatever else the policy holds, such as where data may go, is carried over untouched and is not offered here.

**D5. The database holds the same rule.** Migration 0932 refuses a write from a worker login, an assistant, a service, an API key, an admin, or an owner without a recent second factor. A version set aside never comes back: going back to older limits is a new version. The migration was needed because 0101 grants the write to a role that the worker and agent logins inherit.

**D6. A change takes, and never gives.** A run already keeps its own turns, ability uses, tokens, cost, time and depth, copied from its published spec. The company's depth and the number of helpers were read from the limits in force at that moment, so raising them could have widened a run already going. A run now gets the strictest of the limits in force now, those in force when the run a person started began, every version since, and those each assistant in its chain was published under. A missing or unreadable version allows none. Lowering the depth therefore applies at once. Any other lowered limit reaches an assistant when it is published again.

**D7. One helper at a time.** A run waits for the helper it asked, so the page offers no number of helpers and writes 1.

## Left open on purpose

- **Handing work on is still off everywhere.** `ai.delegation_birth_capability_on()` (0548) needs a reviewed migration that has not been written. An owner can allow a depth and publish such an assistant, but a run that tries is refused. The page and the guide say so.
- **An assistant is not told which others it may ask.** It has to know the other one's exact version ID.
- **A lowered limit does not reach an assistant already published,** except for the depth. Applying it would stop assistants in use without warning.

## Not proven

Unit tested: what the checks send with skills, what they refuse, which reports publish, the ranges and the carrying over of other fields, and the strictest-of rule. Migration 0932, the service, tenant isolation, each refused login, and a run going while limits change have tests written for CI's database. No real model has been checked with a skill, and none has handed work on.
