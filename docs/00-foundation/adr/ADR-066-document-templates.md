# ADR-066: Document templates in Uzbek and Russian

**Status:** Accepted for build, not yet seen on a running system. No new tables.
**Date:** 2026-12-18

## Context

Companies in Uzbekistan write the same few documents every week: a service contract, an act of completed work (bajarilgan ishlar dalolatnomasi / акт выполненных работ) and an invoice for payment, in Uzbek or Russian. They asked for them to be filled in from Ensemus and kept with the work.

## Decisions

**D1. Templates are release data.** Three kinds, each in Uzbek (Latin script) and Russian, with fields for number, date, city, both parties and their tax IDs (STIR / ИНН), the work or service, the amount and currency as typed, and the payment date. A test checks each fills every field it names and leaves no placeholder.

**D2. A draft, never a calculation or a claim.** A template computes nothing: no VAT, no totals, no amounts in words. An empty field is left as a blank line to fill by hand. Every draft ends with a line, in its language, saying it is a draft to check with a lawyer or accountant. No template claims to meet any law or standard.

**D3. Saved as an ordinary file on the work.** The filled draft is saved as a plain-text file through the same upload path and rules as any file a person attaches, so only someone who may change the work can add it, and it is kept, exported and deleted like any other file. Nothing new is stored.

## Not proven

Rendering is unit tested in both languages. Saving the file on a real system has not been run. The wording has not been reviewed by a native-speaking lawyer or accountant; it is a starting point.
