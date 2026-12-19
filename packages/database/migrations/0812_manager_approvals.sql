-- FLAGGED FOR HUMAN SECURITY REVIEW
-- A process step can ask "the manager of whoever started this". 0418 refused every such approval, because
-- nobody recorded a manager. 0811 does. Both functions below are 0418's text with one change each.
--
-- The request is where the rule is asked: the person asked has to be the starter's manager at that moment,
-- and an approval's approver can never be changed afterwards (no role may update that column).
CREATE OR REPLACE FUNCTION studio.guard_process_approval_request() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE r studio.process_runs%ROWTYPE;s studio.process_specs%ROWTYPE;x studio.process_run_steps%ROWTYPE;choice jsonb;
BEGIN
 SELECT process.* INTO r FROM studio.process_step_births b JOIN studio.process_runs process
 ON process.organization_id=b.organization_id AND process.id=b.run_id WHERE b.organization_id=NEW.organization_id AND b.work_unit_id=NEW.work_unit_id;
 IF r.id IS NULL THEN RETURN NEW;END IF;
 IF NEW.organization_id IS DISTINCT FROM app.current_organization_id() OR NEW.status<>'pending' OR NEW.decided_at IS NOT NULL
 OR NEW.requested_by_membership_id IS DISTINCT FROM app.current_membership_id() OR NEW.requested_by_membership_id=NEW.approver_membership_id
 OR NOT studio.process_requested(r.id) OR r.status NOT IN ('running','waiting') OR r.stop_code='STOP_REQUESTED' THEN
 RAISE EXCEPTION 'PROCESS_APPROVAL_INTENT_REQUIRED' USING ERRCODE='EN418';END IF;
 IF NEW.tool_name='process.step_approval' THEN
   SELECT * INTO s FROM studio.process_specs WHERE organization_id=r.organization_id AND id=r.spec_id;
   SELECT * INTO x FROM studio.process_run_steps WHERE organization_id=r.organization_id AND run_id=r.id AND work_unit_id=NEW.work_unit_id;
   SELECT v INTO choice FROM jsonb_array_elements(s.spec->'steps') v WHERE v->>'key'=x.step_key;
   IF app.current_actor_type()<>'delegated' OR app.current_membership_id() IS DISTINCT FROM r.started_by_membership_id
   OR choice->>'kind' IS DISTINCT FROM 'human_approval'
   OR NEW.target_ref IS DISTINCT FROM 'process_run:'||r.id::text
   OR NEW.action IS DISTINCT FROM jsonb_build_object('toolName','process.step_approval','toolVersion','1','targetRef','process_run:'||r.id::text,
   'payload',jsonb_build_object('process_run_id',r.id,'step_key',x.step_key,'spec_sha256',s.spec_sha256))
   OR NEW.action_hash IS DISTINCT FROM encode(sha256(convert_to('{"payload":{"process_run_id":'||to_jsonb(r.id::text)::text||',"spec_sha256":'||to_jsonb(s.spec_sha256)::text||',"step_key":'||to_jsonb(x.step_key)::text||'},"targetRef":'||to_jsonb('process_run:'||r.id::text)::text||',"toolName":"process.step_approval","toolVersion":"1"}','UTF8')),'hex') THEN
   RAISE EXCEPTION 'PROCESS_APPROVAL_BINDING_REQUIRED' USING ERRCODE='EN418';END IF;
 ELSE
   IF NOT studio.process_native_person_allowed() OR NOT knowledge.can_read_work(NEW.work_unit_id,app.current_membership_id()) THEN
   RAISE EXCEPTION 'PROCESS_APPROVAL_PERSON_REQUIRED' USING ERRCODE='EN418';END IF;
 END IF;
 IF NEW.tool_name='process.step_approval' AND choice->>'approverRole'='starter_manager' AND NOT EXISTS(
   SELECT 1 FROM org.memberships starter WHERE starter.organization_id=r.organization_id AND starter.id=r.started_by_membership_id
   AND starter.manager_membership_id=NEW.approver_membership_id) THEN
   RAISE EXCEPTION 'PROCESS_APPROVER_UNAVAILABLE' USING ERRCODE='EN418';END IF;
 PERFORM 1 FROM org.memberships m WHERE m.organization_id=r.organization_id AND m.id=NEW.approver_membership_id AND m.status='active' FOR SHARE NOWAIT;
 IF NOT FOUND OR NOT knowledge.can_read_work(NEW.work_unit_id,NEW.approver_membership_id) THEN
 RAISE EXCEPTION 'PROCESS_APPROVER_UNAVAILABLE' USING ERRCODE='EN418';END IF;
 RETURN NEW;
END $$;
--> statement-breakpoint
-- So a decision the manager made stays valid when the starter later reports to someone else. Asking again
-- here would fail a whole run because of an ordinary reorganisation. Everything else is still asked: that
-- they are active, can read the work, are not the starter, and decided this exact step.
CREATE OR REPLACE FUNCTION studio.process_approval_valid(p_run uuid,p_key text,p_approval uuid) RETURNS boolean LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE r studio.process_runs%ROWTYPE;s studio.process_specs%ROWTYPE;a work.approvals%ROWTYPE;x studio.process_run_steps%ROWTYPE;choice jsonb;
BEGIN
 SELECT * INTO r FROM studio.process_runs WHERE organization_id=app.current_organization_id() AND id=p_run;
 SELECT * INTO s FROM studio.process_specs WHERE organization_id=r.organization_id AND id=r.spec_id;
 SELECT * INTO x FROM studio.process_run_steps WHERE organization_id=r.organization_id AND run_id=r.id AND step_key=p_key;
 SELECT v INTO choice FROM jsonb_array_elements(s.spec->'steps') v WHERE v->>'key'=p_key;
 IF r.id IS NULL OR x.work_unit_id IS NULL OR choice->>'kind' IS DISTINCT FROM 'human_approval' THEN RETURN false;END IF;
 IF NOT knowledge.lock_structured_record('work_unit',r.root_work_unit_id) OR NOT knowledge.lock_structured_record('work_unit',x.work_unit_id) THEN RETURN false;END IF;
 SELECT * INTO a FROM work.approvals WHERE organization_id=r.organization_id AND id=p_approval FOR SHARE NOWAIT;
 PERFORM 1 FROM org.memberships m WHERE m.organization_id=r.organization_id AND m.id=a.approver_membership_id
 AND m.status='active' FOR SHARE NOWAIT;
 RETURN FOUND AND a.status='approved' AND a.work_unit_id=x.work_unit_id
 AND a.tool_name='process.step_approval' AND a.target_ref='process_run:'||r.id::text
 AND a.requested_by_membership_id=r.started_by_membership_id AND a.approver_membership_id<>r.started_by_membership_id
 AND a.action=jsonb_build_object('toolName','process.step_approval','toolVersion','1','targetRef','process_run:'||r.id::text,
 'payload',jsonb_build_object('process_run_id',r.id,'step_key',p_key,'spec_sha256',s.spec_sha256))
 AND a.action_hash=encode(sha256(convert_to('{"payload":{"process_run_id":'||to_jsonb(r.id::text)::text||',"spec_sha256":'||to_jsonb(s.spec_sha256)::text||',"step_key":'||to_jsonb(p_key)::text||'},"targetRef":'||to_jsonb('process_run:'||r.id::text)::text||',"toolName":"process.step_approval","toolVersion":"1"}','UTF8')),'hex')
 AND a.decided_at IS NOT NULL AND a.decided_at<a.expires_at AND knowledge.can_read_work(x.work_unit_id,a.approver_membership_id)
 AND (CASE choice->>'approverRole' WHEN 'named_reviewer' THEN EXISTS(SELECT 1 FROM work.work_assignments wa
 WHERE wa.organization_id=r.organization_id AND wa.work_unit_id=r.root_work_unit_id
 AND wa.membership_id=a.approver_membership_id AND wa.responsibility='reviewer')
 WHEN 'starter_manager' THEN true ELSE a.approver_membership_id=s.published_by_membership_id OR EXISTS(
 SELECT 1 FROM org.memberships m WHERE m.organization_id=r.organization_id AND m.id=a.approver_membership_id AND m.role IN ('owner','admin') AND m.status='active') END)
 AND EXISTS(SELECT 1 FROM work.approval_decisions d WHERE d.organization_id=r.organization_id AND d.approval_id=a.id
 AND d.actor_membership_id=a.approver_membership_id AND d.decision='approve' AND d.action_hash=a.action_hash
 AND d.decided_at<=a.expires_at) AND EXISTS(SELECT 1 FROM platform.domain_events e JOIN platform.outbox_events o ON o.organization_id=e.organization_id AND o.event_id=e.id WHERE e.organization_id=r.organization_id AND e.event_type='approval.resolved' AND e.aggregate_type='work_unit' AND e.aggregate_id=x.work_unit_id AND e.actor_type='membership' AND e.actor_id=a.approver_membership_id AND e.payload=jsonb_build_object('approval_id',a.id,'work_unit_id',x.work_unit_id,'outcome','approved'));
END $$;
