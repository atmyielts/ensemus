# ADR-045: Saved work filters and changing several pieces of work at once

**Status:** Accepted for build, not yet seen on a running system. FLAGGED FOR HUMAN SECURITY REVIEW: a new table a person writes (migration 0864).
**Date:** 2026-12-18

## Context

People who work from the work list filter it the same few ways every day, and rebuild the filter each time. When a client moves a deadline or someone leaves, they then open each piece of work in turn to change the same thing. Both are slow, and the second is where mistakes creep in.

## Decisions

**D1. A saved filter is the list's own query, under a name, and nothing else.** It stores the query exactly as the work list's address carries it, never a whole address, never a place in a list and never a calendar month. It stores nothing the list found. Opening one reads the list again under the reader's rules as they are now, so a saved filter can never show what its person could not see anyway. "Mine" stays "mine": it is saved as the word, not as a person.

**D2. Each person's filters are their own.** Only they see, save and remove theirs, at the web tier, and the database holds the same (0864: restrictive own-row policy, no UPDATE grant, so a filter is replaced and never moved to someone else). At most 20 per person in a company. Saving under a name already used replaces it.

**D3. Changing several pieces is changing each one alone, in turn.** There is no bulk authority. Each ticked piece goes through the same service as on its own page (`setOwner`, `updateWorkUnit`), with its own version check, in its own transaction. A refusal for one is counted and leaves it as it was, and never undoes or hides another. At most 50 at once, and no piece twice.

**D4. Only the owner and the due date change this way.** A status change carries evidence, reviews and approvals, so it stays one piece at a time, on the piece's own page.

**D5. Nothing on the existing work list moves.** Saved filters are a new section below the list, and the bulk page is its own page, reached from that section. The list's filters, views and table are as they were.

## Not proven

Written and unit tested where it is pure: the saved query, the bulk page's address and outcome, and the one-at-a-time loop. The database rules and the services against a real database have not been run here; the test for them is written for CI's run.
