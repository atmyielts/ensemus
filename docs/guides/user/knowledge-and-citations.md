---
title: Knowledge and cited answers
audience: user
area: knowledge
tickets: [UX-18, KNOW-01, KNOW-03]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/knowledge/layout.tsx, apps/web/src/app/o/[organizationId]/knowledge/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/new/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/search/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/ask/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/answers/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/answers/[answerId]/page.tsx, apps/web/src/app/o/[organizationId]/knowledge/sources/[sourceId]/page.tsx, apps/web/src/components/knowledge-upload-form.tsx, apps/web/src/components/knowledge-form.tsx, apps/web/src/components/knowledge-source-file.tsx, apps/web/src/components/knowledge-view.tsx, apps/web/src/components/navigation-model.ts, apps/web/src/components/ui.tsx, apps/web/src/lib/knowledge-files.ts, apps/web/src/lib/knowledge-source-view.ts, apps/web/src/lib/messages.ts, apps/web/src/lib/reason-words.ts, apps/web/src/server/knowledge-actions.ts, packages/application/src/knowledge/sources.ts, packages/application/src/knowledge/answers.ts, packages/workflows/src/knowledge-model-job-activities.ts, packages/workflows/src/knowledge-answer-workflow.ts, workers/workflow/src/agent-composition.ts, packages/application/src/knowledge/ingest.ts, packages/database/migrations/0201_knowledge_security.sql, packages/domain/src/knowledge.ts, packages/domain/src/policy.ts, tests/integration/knowledge-sources.test.ts, tests/integration/knowledge-retrieval.test.ts, tests/integration/knowledge-answers.test.ts, tests/browser/specs/knowledge.spec.ts, tests/browser/specs/knowledge-source-management.spec.ts, packages/application/src/knowledge/answer-models.ts, packages/application/src/knowledge/compiler.ts, apps/web/src/lib/knowledge-refusal.ts, tests/unit/ask-knowledge.test.ts, apps/web/src/components/knowledge/ask-colleague.tsx]
tests: [tests/integration/knowledge-sources.test.ts, tests/integration/knowledge-retrieval.test.ts, tests/integration/knowledge-answers.test.ts, tests/browser/specs/knowledge.spec.ts, tests/browser/specs/knowledge-source-management.spec.ts, tests/integration/record-grid.test.ts]
---

# Knowledge and cited answers

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

**Knowledge** in the menu is your company's library of documents. You can add a document, choose who reads it, and find the exact passage that uses the words you are looking for. You can also ask a question and get an answer written from those documents, once an owner or admin has approved an AI model for it.

## Add a document

Any member, admin or owner can add one. Open **Knowledge** and press **Add a source**.

1. Under **Document**, choose the file.
2. Type a **Source name**.
3. Under **Who can see this**, choose how private it is. It starts on **Restricted**, the most private.
4. Under **Share with**, choose who may read it. You can always read what you add.
5. Press **Add source**.

| Level | Who you can share it with |
|---|---|
| **Restricted** | Named people |
| **Confidential** | Named people and teams |
| **Internal** or **Public** | Named people, teams, or **Everyone in this organization** |

**Public** here does not publish anything outside your organization.

You can add PDF, Word, PowerPoint, Excel, text, Markdown, CSV, HTML and JSON files, up to 25 MB each. Save older Word, PowerPoint and Excel files in the current format first. [How documents are indexed](embeddings.md) says what is read from each file and why one can be rejected.

Files can also come from a connected account. See [Google Workspace](google-workspace.md) and [Microsoft 365](microsoft-365.md).

## Look after a document

Select a document to see its state and to press **Download source file**. The person who added it, owners and admins can also:

- Press **Add access** or **Remove access for** a person or team, under **Source access**.
- Choose **Make this source more private**. You cannot make it less private again.
- Upload a newer copy under **Source versions**, if they can read the document. People keep searching the earlier version until the new one has been read. You can upload the next one only when the last one has finished.
- Remove it. See [Removing access to a source](removing-access.md).

**A rejected file is still stored, even one the virus check found unsafe.** Nobody can search or download an unsafe file, and its page has no **Download source file** button. Upload a clean copy or remove the source. If **Malware check** says **The check did not finish**, the file can still be downloaded, so be careful with it.

For a file from a connected account, you change who can read it in that service, not here.

Owners and admins see that every document exists. One that is not shared with them shows as **Source with limited access**, and they cannot read it.

## Find a passage

Open **Find a passage**, type in **Words to look for** and press **Find passages**. You get up to 10 passages, each with a link to its document.

- All your words have to be in the same passage, so fewer words find more.
- It knows English word endings, such as "invoice" and "invoices". In other languages, type the word as the document has it.
- It searches the current version of the documents you can read, and nothing else. It does not say when something was left out.
- What you type is not sent to an AI model.

To look through work, people and clients as well, see [Searching your company](search.md).

## Ask a question

Asking needs an AI model that an owner or admin has approved for answers. See [Model providers and routing](model-providers.md). If there is none, the page says **No AI model is approved to answer questions right now**. You can still use **Find a passage**.

1. Open **Ask a question** and type **Your question**.
2. Under **How private is your question?**, choose the level of the most private detail in it. It starts on the most private level that can be answered. If the page names the most private level with an approved model, a question above that level is not saved or sent.
3. If your company has approved more than one model, choose one under **Which AI model should answer?**. With only one, there is nothing to choose.
4. Press **Ask question**. The answer appears on the page that opens, and stays under **My answers**.

The answer is written from documents you can read. Your question and the passages it found go to the approved model. Under **Where this answer comes from** you see the passages the answer used. Read them before you rely on it, because a model can be wrong.

Ensemus looks for passages that hold the main words of your question, all in the same passage. A short question in the words of the document finds more than a long one.

| What you see | What it means |
|---|---|
| **No supporting passages** | No document you can read has a passage with those words, so no answer was written. Ask with fewer or different words |
| **Could not answer** | The question was stopped, and the page says why. If it names the approval for answers, ask an owner or admin to check it |
| **Failed** | The model did not finish, a limit was reached, or a passage was more private than the approval allows. Ask an owner or admin before you ask again |

Only you can see your questions and answers. An answer disappears if you lose access to a document it used.

### When there is no answer

Under an answer that could not be written, choose a person under **Who may know** and press **Send the question**. It becomes work they own, with the same privacy as your question, so whoever can see that work can read the question. They answer in its comments, and you are told in your **Inbox**. Then add the answer as a document, so the next person finds it. While no model is approved, the same form is on **Ask a question**.

## When it refuses

| What you see | What to do |
|---|---|
| That file is larger than 25 MB, so it was not added. Attach a smaller one. | Split the file or make it smaller |
| That kind of file cannot be added to company knowledge. | Save it as one of the kinds listed above |
| This source is too sensitive to share that widely. Choose fewer people. | Share with named people, or with a team if it is **Confidential** |
| Who can see this comes from where it is stored. Change it there. | Change it in the connected service |
| No AI model is approved to answer a question this private, so it was not saved or sent. If nothing in it is that private, choose a lower level. Otherwise, ask an owner or admin to approve a model for answers. | Do what it says. Your question is still in the form |
| Choose an AI model that is approved for a question this private, then ask again. If you see no models to choose from, reload the page first. | Choose another model, or a lower level if that is true of your question |
| Someone else changed this first. Check the latest version and try again. | Reload the page and redo your change |
