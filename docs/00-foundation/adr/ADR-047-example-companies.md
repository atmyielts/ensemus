# ADR-047: Example companies

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: migration 0866.
**Date:** 2026-12-18

## Context

A new organization is empty, so a person cannot see how Ensemus looks with real-shaped work in it. Packs already supply assistant and workflow drafts; nothing supplies clients, projects and work.

## Decisions

**D1. Three fixed example companies:** a marketing agency, a clinic and an online shop. Each is one or two clients, one project and four pieces of work due over two weeks. Every name starts with "Example". No real person, company or number appears, the clinic holds no patient data, nothing is sent and no assistant runs.

**D2. Only an owner or admin adds or removes one,** as themselves at the web tier. The service checks the role and the database checks it again (`experience.starter_manager()`).

**D3. Adding is one transaction.** Clients and the project are written with the same columns as their own services; work goes through `createWorkUnitInTx`. A failure leaves nothing behind. One live set per kind.

**D4. Removing follows the rules a person would meet.** Open work is cancelled through `transitionWorkUnit`, then the project and clients are archived through their own services. Nothing is deleted; completed work stays completed. Anything those rules refuse is left and counted, and the set stays until a later removal finishes.

**D5. Kept and erased with the company.** `experience.starter_sets` is erased with the organization and is not exported; the clients, project and work it made are exported as themselves.

## Not proven

Written and type-checked. The database rules and the add-and-remove path have not run here.
