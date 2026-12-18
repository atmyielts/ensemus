# ADR-067: Audit export pack

**Status:** Accepted for build, not yet seen on a running system. No new tables.
**Date:** 2026-12-18
**Extends:** M8 audit log (append-only `governance.audit_events`)

## Context

Auditors and compliance officers ask for the audit log for a period as a file they can keep and check. The log is append-only and already readable by owners and admins, but only reached the outside as part of a whole-company export.

## Decisions

**D1. One file: the rows and a manifest.** An owner or admin chooses a range of whole days, at most 366, and downloads one JSON file holding the entries as CSV (fixed columns, RFC 4180 quoting) and a manifest naming the format, company, range, row count, who made it, when, and the SHA-256 of the exact CSV bytes. Keeping both in one file means the checksum always describes what was downloaded with it.

**D2. Bounded, never cut short.** At most 50,000 entries per file; a range holding more is refused with a message to choose fewer days.

**D3. Safe in a spreadsheet.** A cell beginning with `=`, `+`, `-`, `@`, a tab or a carriage return is prefixed with a quote mark, so opening the CSV never runs a formula.

**D4. Recorded.** Making a pack writes `audit.exported` to the audit log in the same transaction. Rows are read under the ordinary rules, so only the company's own entries are included.

## Not proven

CSV, quoting, the manifest and ranges are unit tested. Reading the log on a running system and downloading the file have not been run. The database test is written for CI's run.
