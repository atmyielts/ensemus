-- FLAGGED FOR HUMAN SECURITY REVIEW
-- PROPOSED SECURITY SQL (ADR-043, extends ADR-040). Not yet reviewed by a person.
-- Repeating work may name a published assistant to start on each piece it makes, as the schedule's person.
--
-- The assistant is part of the schedule's fixed content: 0860's guard compares every column but the moving
-- ones, so nobody can change it after birth. An occurrence that names a run must name one this person just
-- started on that same work. No foreign key to ai.*, so erasure keeps its order; the policies check instead.
ALTER TABLE "work"."work_schedules" ADD COLUMN "agent_version_id" uuid;
--> statement-breakpoint
ALTER TABLE "work"."work_schedule_occurrences" ADD COLUMN "agent_run_id" uuid;
--> statement-breakpoint
ALTER TABLE "work"."work_schedule_occurrences" ADD COLUMN "run_stop_code" text;
--> statement-breakpoint
ALTER TABLE "work"."work_schedule_occurrences" ADD CONSTRAINT "work_schedule_occurrences_run_check" CHECK (
  ("work"."work_schedule_occurrences"."agent_run_id" is null or "work"."work_schedule_occurrences"."run_stop_code" is null)
  and (("work"."work_schedule_occurrences"."agent_run_id" is null and "work"."work_schedule_occurrences"."run_stop_code" is null)
    or "work"."work_schedule_occurrences"."outcome" = 'created')
  and ("work"."work_schedule_occurrences"."run_stop_code" is null
    or "work"."work_schedule_occurrences"."run_stop_code" ~ '^[A-Z_]{1,64}$'));
--> statement-breakpoint

-- Only an assistant version of this organization, and only from a person at the web tier, as 0860 births.
CREATE POLICY schedule_agent_birth ON work.work_schedules AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (agent_version_id IS NULL OR EXISTS (SELECT 1 FROM ai.agent_versions v
    WHERE v.organization_id = work_schedules.organization_id AND v.id = work_schedules.agent_version_id));
--> statement-breakpoint

-- A run named on an occurrence is the delegated person's own, on the work this occurrence made, for the
-- version the schedule names.
CREATE POLICY occurrence_run_birth ON work.work_schedule_occurrences AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (agent_run_id IS NULL OR (app.current_actor_type() = 'delegated' AND EXISTS (
    SELECT 1 FROM ai.agent_runs r JOIN work.work_schedules s
      ON s.organization_id = r.organization_id AND s.id = work_schedule_occurrences.schedule_id
    WHERE r.organization_id = work_schedule_occurrences.organization_id
      AND r.id = work_schedule_occurrences.agent_run_id
      AND r.work_unit_id = work_schedule_occurrences.work_unit_id
      AND r.initiator_membership_id = app.current_membership_id()
      AND r.initiator_membership_id = s.created_by_membership_id
      AND r.agent_version_id = s.agent_version_id)));
