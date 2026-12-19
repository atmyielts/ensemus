# ADR-040: Work that repeats

**Status:** Proposed. FLAGGED FOR HUMAN SECURITY REVIEW: migration `0860_work_schedules`. Nobody outside the project has reviewed it.
**Date:** 2026-12-17
**Deciders:** Project owner, who asked for repeating work on this date. Security owner for D2 to D4. Not yet decided by the security owner.
**Builds on:** ADR-024 D4 (row-level security), ADR-031 D7 (process runs), ADR-032 D5 (a company's standing), ADR-039 (worker logins).

## Context

People expect to say "do this every Monday". Nothing in Ensemus could. Work, workflows and assistants each started only when a signed-in person asked.

For workflows that was a decision. ADR-031 D7 says "Starting runs is a person's act", because a mistake in a trigger that fires for a whole company "is a mass mailing". This record has to answer that and not go round it.

## Decisions

| # | Decision |
|---|---|
| **D1** | A schedule belongs to one person, and acts only with what that person may do at the moment it fires. |
| **D2** | What a schedule will make never changes after it is saved. To change it, end it and save another. |
| **D3** | Only the platform worker can fire one, and each due moment can be used once. |
| **D4** | A refusal pauses the schedule and tells someone. It never retries with more authority, and never fires quietly as nobody. |
| **D5** | After time away, only the latest missed moment is made up. The others are counted and not repeated. |
| **D6** | Work comes first. Workflows and assistants are not schedulable until their own start rules accept a schedule. |

### D1. One person's authority, read afresh

The person who saves a schedule is the person it acts for. When it fires, the worker takes a delegated context, which reads that person's membership and role again. Someone who has left, lost the project or lost the role makes nothing.

This is how it meets ADR-031 D7. A person still decides that something starts, in advance and for named moments. It is not a trigger on events, so nothing outside the calendar can set it off, and one schedule makes one thing each time.

### D2. Saved content does not change

An owner or admin can see most schedules, and can stop them. If they could also edit one, they could have work made in another person's name. So the title, objective, project, classification, criteria and dates are fixed at birth, by column grants and by a trigger. Others may pause or end a schedule. Only its own person may start it again.

### D3. Firing

The upkeep pass that already runs for each company every 15 minutes looks for schedules that are due. Work can therefore appear up to 15 minutes after its time, and the page says so.

- The pass locks the schedule, makes the work, records the occurrence and moves to the next date in one transaction. A crash leaves all of it or none.
- The occurrence's key is the schedule and the due moment, so a second worker cannot use the same one.
- The company's standing is checked first. A paused or suspended company makes nothing and loses nothing: its schedules wait where they are.
- The worker never reads the new work back. The rule on who may read work (`work.material_reader`) is unchanged.

### D4. Refusals

If the project has been put away, or the person may no longer do this, the occurrence is recorded as skipped with its reason, the schedule is paused, and its person is told. If the person has left, the company's owners are told, except about restricted work, whose existence is not theirs to learn.

### D5. Time

A rule is a clock time in a named time zone, so "Monday at 09:00" stays 09:00 across a clock change. An hour the clocks jump over moves later that day. An hour that happens twice is used once, the first time. A month with no 31st uses its last day.

### D6. Workflows and assistants

The database accepts a workflow start only from a signed-in person (`0418`), and an assistant run only from a person, a workflow step or a client onboarding. Each needs its own named branch, with its own review. Until then the product offers no schedule for either, and says nothing that suggests it.

## Consequences

- Schedules are content. They are erased with the company and reached by the eraser. They are not in an export: a copy that started making work in another system would surprise people. An import brings none.
- Assistants read no schedules.
- There is no "run now". Making the work by hand already does that.

## Rejected

- **One Temporal Schedule for each rule.** PostgreSQL would no longer be the only place that says what is due, and a restore could bring back one without the other.
- **Firing as the company.** A service has no person behind it, so nobody would answer for the work.
- **Making up every missed moment.** A week's outage would hand people seven copies of the same task.
