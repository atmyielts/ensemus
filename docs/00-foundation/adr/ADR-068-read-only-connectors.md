# ADR-068: Read-only sources for 1C, Bitrix24, Google Workspace and Microsoft 365

**Status:** Adapters built and tested against generated data only. Not wired into connection setup, and not run against any real system.
**Date:** 2026-12-18
**Extends:** ADR-033 (business connectors), ADR-038 (workspace suites)

## Context

Companies in Uzbekistan keep their counterparties and invoices in 1C:Enterprise and their deals in Bitrix24, and their calendars and files in Google Workspace or Microsoft 365. They want Ensemus to read these, never to change them.

## Decisions

**D1. One read-only shape.** `packages/connectors/src/readonly` gives each source the same interface: named streams, paged by a cursor, each record mapped to a source, stream, external ID, title, last change and a few named text fields. 1C: counterparties (with tax ID) and buyer invoices, through its standard OData interface. Bitrix24: deals and contacts, through the list methods of a webhook the company makes with read rights. Google: calendar events and the Drive file list. Microsoft: calendar events and the OneDrive file list, through Graph. File contents and mail are never read.

**D2. GET only, to a pinned host.** Every request is a GET. 1C must be the company's own public HTTPS name (no address, no internal suffix); Bitrix24 must be a `*.bitrix24.<country>` host with a `/rest/<user>/<key>/` root; Google and Microsoft use their fixed API hosts, and a Graph next link is followed only for the same resource on Graph. Anything else is refused before any request.

**D3. No credentials here.** The adapter is given a transport, which alone adds authorization and reaches the network, and must refuse redirects. Failures are codes only (`NOT_ALLOWED`, `UNAVAILABLE`, `REFUSED`, `ADDRESS_REFUSED`), never what the far end said.

**D4. Proven against generated data only.** A mock transport answers each service's own request and page shapes from rows built from a fixed word list; nothing in it is a real company, person or record. No real credential or endpoint was used.

**D5. Not yet in the product.** Turning a source on needs a connection kind with sealed credentials, the egress gateway per host, and where its records go (company knowledge or business records). That wiring, and a reviewer's decision on it, comes next.

## Not proven

Everything here is unit tested against generated data. No adapter has met a real 1C base, Bitrix24 portal, Google or Microsoft tenant.
