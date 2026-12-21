---
title: Custom objects
audience: user
area: knowledge
tickets: [KNOW-07]
modes: [cloud, byom, sovereign]
status: written_untested
sources: [apps/web/src/app/o/[organizationId]/objects/page.tsx, apps/web/src/app/o/[organizationId]/objects/new/page.tsx, apps/web/src/app/o/[organizationId]/objects/types/[typeId]/page.tsx, apps/web/src/app/o/[organizationId]/objects/types/[typeId]/edit/page.tsx, apps/web/src/app/o/[organizationId]/objects/types/[typeId]/new/page.tsx, apps/web/src/app/o/[organizationId]/objects/types/[typeId]/import/page.tsx, apps/web/src/app/o/[organizationId]/objects/records/[recordId]/page.tsx, apps/web/src/components/objects/type-form.tsx, apps/web/src/components/objects/record-form.tsx, apps/web/src/components/objects/record-levels.ts, apps/web/src/components/navigation-model.ts, apps/web/src/server/object-actions.ts, apps/web/src/server/record-import-actions.ts, apps/web/src/components/objects/import-form.tsx, packages/domain/src/record-import.ts, apps/web/src/lib/object-input.ts, apps/web/src/lib/messages.ts, packages/application/src/product/custom-objects.ts, packages/application/src/knowledge/company-search.ts, packages/domain/src/custom-object.ts, packages/domain/src/product-policy.ts, packages/workflows/src/object-migration-activities.ts, workers/workflow/src/dispatcher.ts, packages/database/migrations/0407_object_record_authority.sql, packages/domain/src/custom-object.test.ts, tests/integration/custom-objects.test.ts, tests/unit/web-object-input.test.ts, tests/browser/specs/objects.spec.ts, apps/web/src/components/objects/record-grid.tsx, apps/web/src/components/objects/table-tools.tsx, apps/web/src/components/drop-panel.tsx, apps/web/src/components/objects/table-templates.tsx, apps/web/src/lib/record-grid.ts, packages/domain/src/record-grid.ts]
tests: [packages/domain/src/custom-object.test.ts, packages/domain/src/record-import.test.ts, tests/unit/web-record-sort-and-import.test.ts, tests/integration/record-types-and-import.test.ts, tests/integration/custom-objects.test.ts, tests/unit/web-object-input.test.ts, tests/browser/specs/objects.spec.ts, tests/unit/chat-first-workspace.test.ts, tests/integration/record-grid.test.ts]
---

# Custom objects

> **Not yet tested end to end.** This page was written from the code, and nobody has followed it on a running system yet.

You can keep your own lists in Ensemus, such as suppliers or equipment, with the fields you choose. On screen they are called **Tables**, and each one is in the menu under its own name. A record type says which fields there are. A record is one entry, such as one supplier.

Owners and admins create and change record types. Everyone can add records.

## Who can see a record

| Level | Who can see it |
|---|---|
| **Public** | Everyone in the company, and fine to share outside it |
| **Internal** | Everyone in the company |
| **Confidential** | The person who owns the record, and owners and admins |
| **Restricted** | Only the person who owns the record. Owners and admins cannot see it |

The person who creates a record owns it. They can change it, and so can an owner or admin of the organization who can see it.

The level protects records, not the type. Everyone in the organization can see a type's name and its field names.

## Create a record type

1. Open **Tables** in the menu and press **Create record type**.
2. Enter a **Type name**. You can change it later.
3. Choose **Who can see its records**. Every record is at least this private, and you can only make the type stricter later. **Restricted** is already chosen. Choose another level for a list the team shares.
4. For each field, enter a **Label** and choose a **Field type**, such as **Short text**, **Number**, **Date** or **Choice**. Tick **Required** or **Allow filtering by this field** if you need them. Press **Add another field** for more.
5. To link records to records of another type, press **Add a connection** and choose the **Related type**.
6. Press **Create record type**.

A type can have 64 fields and 16 connections. Up to 8 fields can be used for filtering. A pack can also add types. See [Bundled workflows and packs](workflows-and-packs.md).

## Start from a ready-made table

On **Tables**, owners and admins can press **Make this table** under **Orders**, **Materials** or **Income and expenses**. It is an ordinary type from then on, in the language you made it in, and everyone in the company can see its records. Rename it, and add, change or archive what you like.

## Add and find records

Open a type and press **Create record**. Fill in **Record name** and the fields, choose **Who can see this**, and press **Create record**. **Restricted** is chosen here too, so change it if others should see the record.

To add a record with only a name, type it under **Add a row** below the table. It gets the type's own level.

To change a value, press its cell, write the new one and press Enter. Escape leaves it as it was, and **Undo** puts the last change back. Long notes, records that still have earlier fields and records you may not change are opened by their name instead.

Above the table are **Filter**, **Sort**, **Group**, **Hidden columns** and **Find by name**. Open one, choose, and press **Show these records**. **Show everything again** clears all of it.

What each one does:

- Under **Show only records where**, choose a column, a question such as **is** or **is more than, or after**, and a value. Each time you press the button there is a line for one more, up to 6. For a yes or no column, type `true` or `false`. For a date, type it like `2026-03-31`.
- **Split into groups by** puts the records under each choice of one column, with the total of each group.
- **Columns to hide** leaves columns out for you. Nobody else's table changes, and it does not protect the values: anyone who can see a record can see them all.

Number columns are added up under the table. The totals count every record you can see that fits, not only the ones on the page. The address of the page holds your choices, so you can save it or send it to a colleague. [Search](search.md) also finds records, by their name.

To change the order, open **Sort**, choose one under **Sort by** and press **Show these records**: by name, newest or oldest, recently changed, or by any field that can be used for filtering. Records without a value in that field come last.

## Import records from a CSV file

1. Open the table, press the three dots at the end of the row above it (**More for this table**), and choose **Import CSV**.
2. Choose the file and press **Show what it holds**. Nothing is imported yet.
3. Under **Match the columns**, check which column goes to **Record name** and to each field. Choose **Leave empty** for a field the file does not have.
4. Choose **Who can see these records**. **Restricted** is already chosen, and you cannot go below the type's own level.
5. Press **Import** with the number of records.

Only CSV files work, with column names in the first row, up to 1,000 rows and 2 MB. In Excel, choose **Save as**, then **CSV UTF-8**. The values are checked like the ones you type in the form: a date like `2026-03-31`, `true` or `false`, and a number with a point, such as `1500.5`.

If any row has a problem, nothing is imported. You see each row's number in the file and what to fix. Correct the file and choose it again, or import the other rows without them. The imported records are yours.

## Change, link or remove a record

- Open **Edit record**, make your changes and press **Save record**. Only an owner or admin who can see a record can make it less private, and must first confirm it is them with an authenticator app.
- If the type has connections, open **Add** followed by the connection's name under **Related records**, choose a record and press **Link record**. The link shows on this record, not on the other one. **Unlink** takes it away.
- Open **Remove this record** and press **Remove record**. It leaves the lists and search at once, and you cannot bring it back. Ensemus keeps a marker that it was removed.

## Change the fields of a type

Owners and admins press **Edit type fields**, then **Save a new version**. You can add optional fields and connections, add choices, change a field's label, and make a required field optional.

Existing records are updated in the background. **Updates to existing records** shows how many were updated. A record that could not be updated keeps its earlier version. Once its owner has corrected it, press **Retry remaining records**.

**Make records of this type more private** raises every record below the new level. People who no longer qualify lose access, and you cannot undo it.

## Rename, archive or restore a type

Owners and admins do this at the bottom of the type's page.

- Open **Rename this type**, enter the new name and press **Save name**. Links and integrations keep working.
- Open **Archive this type**, tick the box and press **Archive**. The type leaves the list and takes no new records. Nothing is deleted: its records can still be read, found and removed, but not changed.
- To bring it back, open **Archived types** under the list, choose the type and press **Restore this type**.

A copy of your company's data includes archived types and their records. The copy does not say which types were archived.

## What it cannot do

- You cannot remove a field, change its type, make it required after the type exists, take away a choice or shorten a text limit. You cannot change or remove a connection.
- You cannot delete a record type. Archive it instead.
- You cannot give a record to another owner. If the owner of a **Restricted** record leaves, nobody else can open it.
- You cannot import an Excel file directly, update existing records from a file, or import connections between records.

## When it refuses

The messages say "what is marked", but the form does not mark the field.

| You see | What it means | What to do |
|---|---|---|
| That set of fields is not allowed. Fix what is marked and try again. | A field breaks a rule above, or a **Choice** field has no choices | Check each field |
| That does not fit this kind of record. Fix what is marked and try again. | A value has the wrong form, is too long or is missing | Check each value. A web address starts with `http://` or `https://` |
| Someone else changed this first. Check the latest version and try again. | Another change was saved first, earlier field changes are still being applied, or a connection set to **One record** already has one | Reload, wait for the update, or unlink the first record |
| This record type is archived. Restore it first, then try again. | The type takes no new records or changes | Ask an owner or admin to restore it |
| Confirm it is you with your authenticator app, then try again. No app yet? Add one under Account security. | You are making a record less private | Choose **Verify identity in another tab**, then come back and save |
