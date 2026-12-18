---
title: How documents are indexed
audience: user
area: knowledge
tickets: [MODEL-05]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/knowledge/sources/[sourceId]/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/workloads/page.tsx, apps/web/src/app/o/[organizationId]/settings/models/workload-form.ts, apps/web/src/components/knowledge-source-file.tsx, apps/web/src/components/ui.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/lib/knowledge-files.ts, apps/web/src/lib/knowledge-source-view.ts, apps/web/src/lib/reason-words.ts, packages/application/src/knowledge/ingest.ts, packages/application/src/knowledge/embeddings.ts, packages/application/src/knowledge/model-jobs.ts, packages/application/src/knowledge/model-execution.ts, packages/application/src/ai/knowledge-call-store.ts, packages/application/src/knowledge/company-search.ts, packages/application/src/knowledge/compiler.ts, packages/workflows/src/knowledge-model-job-activities.ts, workers/workflow/src/knowledge-context.ts, packages/domain/src/knowledge.ts, packages/domain/src/policy.ts, packages/knowledge/src/document-parsing.test.ts, packages/knowledge/src/parsing.test.ts, packages/workflows/src/knowledge-ingest-step.test.ts, tests/integration/knowledge-ingest.test.ts, tests/integration/knowledge-embeddings.test.ts, tests/integration/knowledge-model-jobs.test.ts, tests/browser/specs/model-workloads.spec.ts, apps/web/src/lib/knowledge-refusal.ts]
tests: [packages/knowledge/src/document-parsing.test.ts, packages/knowledge/src/parsing.test.ts, packages/workflows/src/knowledge-ingest-step.test.ts, tests/integration/knowledge-ingest.test.ts, tests/integration/knowledge-embeddings.test.ts, tests/integration/knowledge-model-jobs.test.ts, tests/browser/specs/model-workloads.spec.ts]
---

# How documents are indexed

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

A document you add to [Knowledge](knowledge-and-citations.md) is indexed in up to two steps. The first prepares it for word search and sends nothing to an AI model. The second prepares it for search by meaning. It sends the document's text to a model, and runs only after an owner or admin approves it.

## Step 1: reading the document

This starts by itself when you add a file. Ensemus takes out the text, cuts it into short overlapping passages and makes them searchable. Open the document and look at **Reading**.

| What you see | What it means |
|---|---|
| **Saved, waiting to process** | The file is stored and its turn has not come |
| **Processing document** | It is being read |
| **Available in search** | People who may read it can find its passages |
| **Rejected** | This version cannot be read. The page says why |
| **Failed** | Reading did not finish. Ensemus tries again by itself |

If the text looks like it holds a password or a key, the document is raised to **Restricted**. People who had access through a team, or through everyone, can then no longer read it.

Your deployment may have no malware scanner. **Malware check** then says **Not scanned**, and the file is still read. If there is a scanner, a file it finds unsafe is **Rejected** and is never read or searched. For such a file **Malware check** says **Unsafe: malware found**, and nobody can download it. If it says **The check did not finish**, nobody knows yet whether the file is safe.

## What is read and what is not

| File | Not read |
|---|---|
| PDF | Pages that are only pictures. The file is rejected if it has no text you can select, or if it is protected |
| Word | Headers, footers, comments and deleted tracked changes |
| PowerPoint | Speaker notes |
| Text, Markdown, CSV, HTML and JSON | Files not saved as UTF-8 are rejected |

Pictures are never read. A file is rejected whole when it is too long: over 5,000 PDF pages, 2,000 slides or sheets, or 20,000 passages. It is never cut short to fit.

A rejected version is not tried again. Fix the file and upload it as a new version.

## Step 2: search by meaning

Word search finds the words you type. Search by meaning can find a passage that says the same thing in other words. To prepare for it, Ensemus sends **the text of every passage in the document** to an AI model, which returns numbers that stand for the meaning. Ensemus keeps those numbers with the document.

Nothing is sent in this step unless all of these are true:

- An owner or admin has recorded an **Index documents** approval for that one document or that one connection. An approval for the whole organization does not cover indexing.
- The approval has not expired or been revoked, and allows the document's privacy level.
- The person who gave the approval can read the document.
- The model passed its test and is active, and the company budget allows the call.

These are checked again as the passages are sent, a group at a time. If one of them stops being true halfway, the rest is not sent. What was already sent cannot be called back.

## Approve it

1. Open **Administration**, then **Models**, then **Knowledge workload approvals**. Only owners and admins can.
2. Under **Workload**, choose **Index documents**. Under **Scope**, choose one source or one connection.
3. Fill in **Source reference** with the last part of the address of the document's page, or **Connection reference** for a connection.
4. Tick **Semantic indexing** and a tested model. Choose the **Highest permitted classification**, the limits and an expiry.
5. Press **Approve workload**. You need a fresh code from your authenticator app.

Documents already added are picked up later by a regular check, not at once. If indexing fails, the page says **Search by meaning could not be set up; word search still works.** It is not tried again under the same approval. Revoke that approval and record a new one.

**Revoke approval** stops new calls. It does not remove what was already indexed.

## What it does not do yet

- **Without an approval, a document is searched by its words only.** Its page says **Search by meaning is off for this document, because no AI model is approved to prepare it.** Nothing was sent.
- **Find a passage** and [the company search](search.md) use words only, even for a document that has been indexed by meaning.

## Other times text goes to a model

Indexing is not the only way, and the others do not need an **Index documents** approval.

- **Assistants.** When a document is ticked in an assistant's settings, passages from it can go to the model it uses during a run. The access of the person it works for and your company's data rules still apply.
- **Questions.** When someone asks a question on the **Knowledge** page, or a program asks one through the [public API](public-api.md), the question and passages go to a model that has an **Answer a question** approval. See [Knowledge and cited answers](knowledge-and-citations.md).

See [Data classes and what leaves](data-classes-and-egress.md).
