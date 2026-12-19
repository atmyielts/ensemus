-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Access speed, fourth part. Not yet reviewed by a person. The equivalence test 0850 names covers it.
--
-- Three restrictive policies on work.work_units, and one on work.approvals, called the access functions for
-- every row. They now name the same rules as 0850 writes them, so PostgreSQL folds the rules into the query
-- that reads the rows. No policy is dropped, joined to another or made permissive, and each keeps its roles and
-- its command.
--
-- It runs after 0919, whatever its number says: the journal sets the order, and 0863 wrote the
-- work_material_read this one replaces. If that policy is not the one 0863 left, somebody changed who may read
-- work after this was written, so this stops rather than undo it.
DO $$ BEGIN
  IF (SELECT regexp_replace(pg_get_expr(pol.polqual,pol.polrelid),'\s+',' ','g') FROM pg_policy pol
      WHERE pol.polrelid='work.work_units'::regclass AND pol.polname='work_material_read')
    IS DISTINCT FROM '(work.material_reader(id) OR work.scheduled_birth_reader(id, created_by_membership_id, created_at))'
    OR (SELECT pg_get_expr(pol.polqual,pol.polrelid) FROM pg_policy pol
      WHERE pol.polrelid='work.approvals'::regclass AND pol.polname='approval_work_material_read')
    IS DISTINCT FROM 'work.material_reader(work_unit_id)' THEN
    RAISE EXCEPTION 'WORK_MATERIAL_READ_CHANGED' USING ERRCODE='42501'; END IF;
END $$;
--> statement-breakpoint
-- work_parent_authority: USING only. Its WITH CHECK, which decides writes, is the one 0411 wrote.
ALTER POLICY work_parent_authority ON work.work_units USING (
  knowledge.is_service_actor() OR (EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=work_units.organization_id
    AND m.id=app.current_membership_id() AND m.user_id=app.current_user_id() AND m.status='active')
  AND (project_id IS NULL OR EXISTS(SELECT 1 FROM knowledge.record_open_to('project',work_units.project_id,app.current_membership_id())))));
--> statement-breakpoint
ALTER POLICY inherited_work_body_read ON work.work_units USING (
  NOT EXISTS(SELECT 1 FROM knowledge.work_input_refusals(work_units.id,app.current_membership_id())));
--> statement-breakpoint
-- work.material_reader answers for a signed-in person with the test below, and for every other login with its
-- own. The person's test is written out here word for word; everyone else is still asked through the function,
-- which is unchanged and still answers for a person wherever else it is called. The two cases added since, a
-- standing instruction (0914, inside material_reader) and a schedule's new work (0863, beside it), both need the
-- worker's own login, so they are never true for a signed-in person and stay whole for everyone else.
ALTER POLICY work_material_read ON work.work_units USING (
  CASE WHEN app.is_web_login() AND app.current_actor_type()='user' THEN
    EXISTS(SELECT 1 FROM org.memberships person WHERE person.organization_id=(SELECT app.current_organization_id())
      AND person.id=app.current_membership_id() AND person.user_id=app.current_user_id() AND person.status='active')
    AND EXISTS(SELECT 1 FROM knowledge.work_own_open_to(work_units.id,app.current_membership_id()))
    AND NOT EXISTS(SELECT 1 FROM knowledge.work_input_refusals(work_units.id,app.current_membership_id()))
  ELSE work.material_reader(id) OR work.scheduled_birth_reader(id,created_by_membership_id,created_at) END);
--> statement-breakpoint
-- The same two branches for an approval, which the navigation counts on every page.
ALTER POLICY approval_work_material_read ON work.approvals USING (
  CASE WHEN app.is_web_login() AND app.current_actor_type()='user' THEN
    EXISTS(SELECT 1 FROM org.memberships person WHERE person.organization_id=(SELECT app.current_organization_id())
      AND person.id=app.current_membership_id() AND person.user_id=app.current_user_id() AND person.status='active')
    AND EXISTS(SELECT 1 FROM knowledge.work_own_open_to(approvals.work_unit_id,app.current_membership_id()))
    AND NOT EXISTS(SELECT 1 FROM knowledge.work_input_refusals(approvals.work_unit_id,app.current_membership_id()))
  ELSE work.material_reader(work_unit_id) END);
