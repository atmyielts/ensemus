# ADR-078: Fewer words, views of work, and records a company shapes itself

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner
- **Builds on:** ADR-045 (saved filters), ADR-053 and ADR-072 (rules, and changing them), ADR-031 D11 (custom objects), ADR-075 (languages)

## Context

The product does a lot and says a lot. Two pages people open all day, a piece of work and an approval, carried about 1,300 and 750 words of their own text, most of it explaining what had already been shown. Custom records could be made but not renamed, retired, sorted or filled from a file. Making a rule meant knowing a sentence in English.

## Decisions

**D1. Explain on request.** On the work page and the approval page, a fact or a warning a person needs to decide stays in view, in fewer words. How something works goes into a native `<details>` with a short name, such as **How this works**. What an approval will do, that sending cannot be taken back, and every irreversible action stay visible. No form, check or action changed.

**D2. One list, three views, one address.** `/work` already had a list, a board and a calendar over the same authorised query and the same filter, chosen by `?view=`, with each capped and saying so, and with a card moved only through the transition service. Nothing was built twice. `?layout=table|board|calendar` is read as another spelling of the same choice, and `view` wins when both are given, because saved filters and links already hold it. A board or a calendar can now be saved without a filter.

**D3. A record type can be renamed and archived.** Both are for owners and admins, against the version they read, and each has its own audit entry. The database already allowed both: 0407 grants those columns, raises the version by one, checks the role and refuses new or changed records of a type that is not active. So nothing about authority is new.

- The key never changes, only the shown name, so links, relations and integrations keep working.
- An archived type leaves the main list and the choices for new connections. Its records stay readable, searchable and removable to the people who could already read them. Restoring puts everything back.
- A pack that would change an archived type is refused, and does not restore it.
- A company copy now includes archived types and their records. It left them out while no type could be archived; leaving a company's own records out of its copy without saying so would be wrong. The copy has no field for the state, so it does not say which types were archived.
- Records can be sorted by name, by when they were created or changed, and by any field a type allows filtering by. A record without the value comes last both ways. The place in a sorted list is still a record's id, read again with the reader's own rights, so no value travels in an address. The public API keeps its order by id.

Migration 0939 adds two indexes for the new orders and nothing else. There is no new table or column, so erasure, export and restore are unchanged.

**D4. Records from a CSV file.** Choose a file, see its first rows, match its columns to the fields, choose who can see the records, import.

- The file is not stored. Its text goes back and forth in the form, so the steps work without JavaScript, and it is read and checked again from the start at the last step.
- A row becomes a record through the code the form uses (`attributeFromText`, `validateRecordAttributes`) and the service function that creates one record, as the person importing. Every record has its own audit entry.
- It is one transaction under one request key: every record, or none. If a row is refused nothing is imported, and the person sees each row's number and what to fix. They can then choose to import the rest.
- At most 1,000 rows and 2 MB. Never below the type's own level, and **Restricted** is chosen first, as in the form.
- CSV only, in UTF-8. Another encoding is refused with how to save the file again, because a guess could change letters without anyone noticing. Excel and Google Sheets both save CSV.
- Text that looks like a formula is kept exactly as written. It does nothing in Ensemus, and is guarded where data is exported for a spreadsheet.

**D5. A rule is read top to bottom.** The rules page opens with a form: **When this happens**, **Do this**, **Ask me first**. It has the fields **Copy and change** already had, and the same service reads them as strictly. **Ask me first** is the choice the service already had to save a rule paused, and it is chosen at the start. It is about starting the rule: the page says that once on, a rule does not ask each time. The sentence in English is still there, one press away, and its draft is now shown in plain words in every language.

## Consequences

- Guides, stack tests and dictionaries quote the shorter words.
- An import of 1,000 rows holds a share lock on the type for its one transaction, so changing the type's fields waits for it.
- A person who wants to be asked each time a rule acts cannot have that yet. That would be a new approval step in the rules engine, not a form.

## Review trigger

Revisit if imports regularly meet the row limit, if people need to update existing records from a file, or if rules need an approval for each action.
