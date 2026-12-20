---
title: Audit export
audience: user
area: security
tickets: [WORK-01]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/automation/audit/page.tsx, apps/web/src/app/o/[organizationId]/automation/audit/pack/route.ts, packages/application/src/audit-pack.ts, packages/domain/src/audit-pack.ts, packages/database/migrations/0933_api_key_writes.sql]
tests: [packages/domain/src/audit-pack.test.ts]
---

# Audit export

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

Owners and admins can download a range of the company's audit log as one file, to give to an auditor.

## Download it

1. On **Work**, follow **Automation** at the bottom of the page, then **Open audit export**.
2. Choose the first and last day, up to a year.
3. Press **Download**.

## What is in the file

- The entries, as CSV: when, who, what they did or tried, to what, and whether it was allowed. When an API key did it, the last column holds the ID of the key.
- A manifest with the range, the number of entries, who made the file and when, and the SHA-256 of the CSV. Anyone can recompute the SHA-256 to check the CSV was not changed.

A range with more than 50,000 entries is refused; choose fewer days. Making the file is itself recorded in the audit log.
