-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-043 D6. The worker, acting for the person a schedule belongs to, must read back the one piece of work
-- that schedule's pass has just made, to start the schedule's assistant on it. 0754's reader has no case for
-- that, so the run start found nothing. This adds the narrowest case that works: everything below must hold.
--   * the platform worker login, as a delegated person, active, with their own user;
--   * the transaction names (app.work_schedule_id) an active schedule of that person's that starts an assistant;
--   * the row was made by that person in this very transaction (created_at is the transaction's now());
--   * no occurrence has recorded it yet;
--   * the person could read it anyway.
-- The check takes the row's own columns, so it never queries work.work_units from inside that table's policy.
-- The selector grants nothing alone: it only picks which of the person's own schedules to check.
CREATE FUNCTION work.scheduled_birth_reader(p_work uuid, p_creator uuid, p_created timestamptz) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT coalesce(session_user='ensemus_worker' AND current_user='ensemus_worker'
   AND app.current_actor_type()='delegated'
   AND p_creator=app.current_membership_id() AND p_created=now()
   AND EXISTS(SELECT 1 FROM work.work_schedules schedule JOIN org.memberships person
       ON person.organization_id=schedule.organization_id AND person.id=schedule.created_by_membership_id
     WHERE schedule.organization_id=app.current_organization_id()
       AND schedule.id::text=current_setting('app.work_schedule_id',true)
       AND schedule.created_by_membership_id=app.current_membership_id()
       AND schedule.status='active' AND schedule.agent_version_id IS NOT NULL
       AND person.user_id=app.current_user_id() AND person.status='active')
   AND NOT EXISTS(SELECT 1 FROM work.work_schedule_occurrences occurrence
     WHERE occurrence.organization_id=app.current_organization_id() AND occurrence.work_unit_id=p_work)
   AND knowledge.can_read_work(p_work,app.current_membership_id()),false)
$$;
REVOKE ALL ON FUNCTION work.scheduled_birth_reader(uuid,uuid,timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION work.scheduled_birth_reader(uuid,uuid,timestamptz) TO ensemus_app;
--> statement-breakpoint
DROP POLICY work_material_read ON work.work_units;
--> statement-breakpoint
CREATE POLICY work_material_read ON work.work_units AS RESTRICTIVE FOR SELECT TO ensemus_app
 USING(work.material_reader(id) OR work.scheduled_birth_reader(id,created_by_membership_id,created_at));
--> statement-breakpoint
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_proc p JOIN pg_roles owner ON owner.oid=p.proowner
   WHERE p.oid='work.scheduled_birth_reader(uuid,uuid,timestamptz)'::regprocedure AND (p.prosecdef OR owner.rolname<>'ensemus_migrator'
     OR p.proconfig IS DISTINCT FROM ARRAY['search_path=pg_catalog'] OR has_function_privilege('public',p.oid,'execute'))) THEN
   RAISE EXCEPTION 'SCHEDULED_BIRTH_READER_POSTCONDITION' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_policy pol WHERE pol.polrelid='work.work_units'::regclass
   AND pol.polname='work_material_read' AND NOT pol.polpermissive AND pol.polcmd='r'
   AND pol.polroles=ARRAY['ensemus_app'::regrole::oid]) THEN
   RAISE EXCEPTION 'WORK_MATERIAL_READ_POSTCONDITION' USING ERRCODE='42501'; END IF;
END $$;
