# ADR-046: Chat with an assistant, one run per message

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a person's own words become a model's input, in a new table the agent reads (migration 0865).
**Date:** 2026-12-18
**Changed by:** ADR-079 D5. Owners and admins can read messages written from 0936 on, each reading is on the record, and any employee may ask the one assistant their company chose.
**Extends:** ADR-028 (governed AI), ADR-041 (assistants that finish)

## Context

A person can start an assistant on a piece of work, but cannot tell it anything: the only words of theirs that reach the model are the work's title, objective and files. People expect to ask an assistant something, read the answer and ask again. Work comments are closed to models on purpose (0820), and the web tier never runs a model.

## Decisions

**D1. Each message starts an ordinary run.** Sending a message starts a run on that work, as the sender, through the same start as any run: their role read again, the work changeable by them, the version published, one live run per work, the run's budget, approvals and limits. The run is then driven by Temporal like any other. There is no new run status, signal or wait, and nothing runs in the web tier.

**D2. The message is kept with its run, and only its sender and that work's later runs of theirs read it.** `ai.run_messages` holds one message per run: the sender, the work, the words (at most 4,000 characters). The database lets it be written only by the sender at the web tier, in the same transaction that starts their own new top-level run on that work. It is read by its sender, and by the agent only while running a top-level run of the same person on the same work, and only messages written no later than that run.

**D3. The model sees the person's words as a request, fenced, never as policy.** The task gains the person's messages on this work, oldest first, the newest marked as the one to answer, each fenced like the work's own text. Policy (the version's instructions and skills) is unchanged. A run without a message keeps its exact prompt bytes.

**D4. The answer is the run's own output.** The chat shows each message beside its run: its status and its result, on the run's page. Nothing new is written for an answer.

**D5. Kept and erased with the run.** A message lives as long as its run's other records, is erased with the company, and is never exported (`private_excluded`, as step payloads are).

**D6. People's comments stay closed to models.** Chat is a separate place, so nothing said between people becomes model input without the speaker choosing to say it to an assistant.

## Not proven

Written and unit tested where it is pure: the prompt section and the message rules. The database rules, a run reading its messages and a full chat against a real model have not been run here.

## Consequence for exports

The tables added from 0862 to 0865 took three export profiles (skill metadata, publisher, meeting settings) past the manifest's 256-table bound for profiles without meeting history, so an export of an organization with a publisher or meeting settings was refused at the end. The bounds are size limits read before anything else in an archive; each archive's inventory must still match its own profile's list entry for entry. They are now named constants, 288 and 320 (from 256 and 288), as the bound was raised once before. A unit test parses every profile's own inventory against them, so the next table that outgrows them fails there and not in an export.
