# ADR-082: An assistant you talk to

**Status:** Accepted for build, not yet seen on a running system.
**Date:** 2026-12-21
**Extends:** ADR-079 (an assistant for every employee), ADR-080 (simpler to use, with nothing removed). Adds one block to ADR-077.

## Context

The owner said of My assistant that people should feel they are talking with an AI. It was a form: a heading, a box, a labelled choice, a button, and a list. A conversation looked like a log.

The owner also saw Uzbek text on an English Home. It was the welcome written for a new company, stored as an ordinary note. A note stays in the language it was typed in, so it could not follow the reader.

## Decisions

**D1. My assistant is a conversation from the first moment.** It greets the person by name, with the box in the middle and a few ways to begin. A person's words are in a bubble on their side, and the answers beside the assistant's mark, with their headings, lists and bold words shown as such. What was just sent is shown at once, before the server has answered.

**D2. One box everywhere.** Home, My assistant and a conversation use the same one. Who can see it, the microphone and Send are inside it. Enter sends and Shift+Enter starts a new line, except on touch keyboards. Without scripts it is an ordinary form.

**D3. Earlier conversations stand beside the current one,** and below it where there is no room.

**D4. A way to begin only fills the box.** The address carries one of four fixed keys and never words, so a link cannot put text into somebody's box. The person finishes the sentence and sends it.

**D5. An answer is text.** Headings, lists, bold and code are read by our own small reader and written by React. An answer cannot hold a link, a picture or markup, so it cannot carry anything out or pretend to be a button.

**D6. It does not pretend.** While no assistant is switched on, the page says so where an answer would stand, names who can switch it on, and the button says that it saves a task.

**D7. The welcome is a block and not a note.** "First steps" greets the reader by name and shows what people come to do, in the reader's own language and only what their role may do. People add, move, hide or remove it like any other block. It is not on the standard Home.

## Consequences

- No database change and no new permission. Runs, budgets, approvals and who may read a conversation are as they were.
- Answers arrive whole, not word by word. Showing them as they are written needs the run service to pass on partial text, and that is not built.
- What people write themselves, such as tasks, notes and documents, stays in the language they wrote it in.
