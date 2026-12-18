# ADR-055: Ready-made department assistants

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a new table an admin writes (migration 0903).
**Date:** 2026-12-18
**Extends:** ADR-031 (the guided builder), ADR-042 (assistant skills), ADR-053 (rules)

## Context

Companies starting with Ensemus do not know what a good assistant for their accountant or their support desk looks like. They asked for ready-made ones they can install, try and remove: an accountant, HR onboarding, sales follow-up, support triage and procurement.

## Decisions

**D1. A template is release data: draft answers, skills and a starter workflow.** Each of the five is an assistant draft's answers (role, outcome, boundaries, limits), its skills as named step lists, and one or two rules (ADR-053). Every template only reads and drafts inside Ensemus (`work.read`, `artifact.read_text`, `artifact.draft.create`), works on public and internal data, writes no memory, drafts for review, and has no budget, so it cannot run until a person gives it one. A test holds every template to this.

**D2. Installing makes a draft and paused rules, through their own paths.** An owner or admin installs a template. The draft is made by the Studio's `createAgentDraft`, owned by the installer, and is never published by installing: a person reviews, budgets and publishes it as with any draft (ADR-031). The rules are made by the rules' own `createRule`, acting as the installer, and start paused with `NOT_STARTED`, so they wait for a person to turn them on. The install record (0903) only remembers what was made; it grants nothing. One live install per template per company; a failed install undoes what it made.

**D3. Skills are written into the draft's reviewed instructions, not shipped as signed skills.** ADR-042's skills are signed bundles that a signer the company trusts must sign. A release cannot sign for a company, so a template's skills are added to the draft's role under "Skill:" headings, where they are read when the draft is reviewed and published, like any instructions. A company can later replace them with signed skills of its own.

**D4. Removing archives the draft and deletes the rules.** A version already published from the draft goes on working, as archiving any draft leaves it, until stopped in the Studio. The page says so before removing.

**D5. Email rules can be narrowed to one kind.** So the accountant's starter rule takes only invoices, a rule on arriving email may name the kind the triage assistant filed it as (ADR-054). This is an optional condition; existing rules read the same.

## Not proven

Written and unit tested where it is pure: every template's tools, limits, skills and rules. Installing and removing against a real database, and the Studio's draft checks on these answers, have not been run. The database test is written for CI's run.
