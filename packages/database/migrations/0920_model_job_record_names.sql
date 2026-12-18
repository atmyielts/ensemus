-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Two rules from 0216 named a table alias after one of their own record variables. PostgreSQL then reads the
-- alias as the variable, which holds nothing yet, and stops with "record is not assigned yet". So every request
-- to index a document under an approval failed, and so would every model call for a Knowledge answer. Nothing
-- was let through. Both are the same rules with that one name changed; no condition and no grant differs.
CREATE OR REPLACE FUNCTION ai.guard_model_job_request() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE a record;q record;doc record;answer_row record;
BEGIN
  IF TG_RELID<>'ai.model_jobs'::regclass OR TG_OP<>'INSERT' OR NEW.organization_id IS DISTINCT FROM app.current_organization_id()
    OR NEW.state<>'prepared' OR NEW.calls<>0 OR NEW.reserved_micros<>0 OR NEW.spent_micros<>0
    OR NEW.reserved_tokens<>0 OR NEW.used_tokens<>0 OR NEW.fenced_at IS NOT NULL OR NEW.finished_at IS NOT NULL
    OR NEW.refusal_code IS NOT NULL OR NEW.result_package_id IS NOT NULL OR NEW.fence_generation<>0 OR NEW.payloads_purged_at is not null OR NEW.purged_fence_generation is not null OR NEW.deadline_at<=clock_timestamp()
    OR NEW.deadline_at>clock_timestamp()+make_interval(secs=>NEW.timeout_seconds) THEN
    RAISE EXCEPTION 'MODEL_JOB_REQUEST_INVALID' USING ERRCODE='EN120';END IF;
  IF NEW.kind='qualification' THEN
    IF NOT ai.model_manager() OR NEW.requester_membership_id IS DISTINCT FROM app.current_membership_id() OR NEW.classification<>'public' THEN
      RAISE EXCEPTION 'MODEL_AUTHORITY_REQUIRED' USING ERRCODE='42501';END IF;
    SELECT * INTO q FROM ai.model_operation_qualifications WHERE organization_id=NEW.organization_id and id=NEW.qualification_id;
    IF NOT FOUND OR q.state<>'requested' OR q.requested_by_membership_id<>NEW.requester_membership_id OR q.request_key<>NEW.request_key
      OR ROW(NEW.max_calls,NEW.max_input_tokens,NEW.max_output_tokens,NEW.max_total_tokens,NEW.max_cost_micros,NEW.timeout_seconds)
        IS DISTINCT FROM ROW(q.max_calls,q.max_input_tokens,q.max_output_tokens,q.max_total_tokens,q.max_cost_micros,q.timeout_seconds) THEN
      RAISE EXCEPTION 'MODEL_QUALIFICATION_REQUEST' USING ERRCODE='EN120';END IF;
    RETURN NEW;
  END IF;
  SELECT * INTO a FROM ai.model_workload_approvals WHERE organization_id=NEW.organization_id and id=NEW.approval_id FOR SHARE;
  IF NOT FOUND OR a.kind<>NEW.kind OR a.revoked_at IS NOT NULL OR a.expires_at<=clock_timestamp()
    OR NEW.deadline_at>a.expires_at OR NEW.max_calls>a.max_calls OR NEW.max_input_tokens>a.max_input_tokens
    OR NEW.max_output_tokens>a.max_output_tokens OR NEW.max_total_tokens>a.max_total_tokens
    OR NEW.max_cost_micros>a.max_cost_micros OR NEW.timeout_seconds>a.timeout_seconds
    OR knowledge.class_rank(NEW.classification)>knowledge.class_rank(a.max_classification) THEN
    RAISE EXCEPTION 'MODEL_APPROVAL_REQUIRED' USING ERRCODE='EN120';END IF;
  IF NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id and m.id=NEW.requester_membership_id and m.status='active') THEN
    RAISE EXCEPTION 'MODEL_REQUESTER_INACTIVE' USING ERRCODE='EN120';END IF;
  IF NEW.kind='document_embed' THEN
    IF app.current_actor_type() IS DISTINCT FROM 'service' OR NEW.requester_membership_id<>a.approved_by_membership_id THEN RAISE EXCEPTION 'MODEL_DOCUMENT_AUTHORITY' USING ERRCODE='42501';END IF;
    SELECT d.*,s.connection_id,s.state source_state,s.classification source_class INTO doc FROM knowledge.documents d JOIN knowledge.sources s ON s.organization_id=d.organization_id and s.id=d.source_id
      WHERE d.organization_id=NEW.organization_id and d.id=NEW.document_id;
    IF NOT FOUND OR doc.state<>'searchable' OR doc.superseded_at IS NOT NULL OR doc.source_state<>'active'
      OR doc.source_id NOT IN(SELECT knowledge.readable_source_ids(NEW.requester_membership_id))
      OR NOT((a.scope='source' and a.source_id=doc.source_id)OR(a.scope='connection' and a.connection_id=doc.connection_id))
      OR NOT('embed'=ANY(a.purposes)) OR greatest(knowledge.class_rank(doc.classification),knowledge.class_rank(doc.source_class))>knowledge.class_rank(NEW.classification) THEN
      RAISE EXCEPTION 'MODEL_DOCUMENT_UNREADABLE' USING ERRCODE='EN120';END IF;
  ELSE
    IF app.current_actor_type() NOT IN('user','delegated') OR NEW.requester_membership_id IS DISTINCT FROM app.current_membership_id() THEN RAISE EXCEPTION 'MODEL_REQUESTER_REQUIRED' USING ERRCODE='42501';END IF;
    IF NEW.kind='answer' THEN
      SELECT * INTO answer_row FROM knowledge.answers WHERE organization_id=NEW.organization_id and id=NEW.answer_id;
      IF NOT FOUND OR answer_row.requester_membership_id<>NEW.requester_membership_id OR answer_row.question_classification<>NEW.classification THEN
        RAISE EXCEPTION 'MODEL_ANSWER_UNREADABLE' USING ERRCODE='EN120';END IF;
    END IF;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION ai.assert_model_call(c ai.model_call_attempts) RETURNS void LANGUAGE plpgsql AS $$
DECLARE j record;a record;q record;p record;r record;is_qualification boolean:=false;
BEGIN
  IF current_user<>'ensemus_agent' OR c.organization_id IS DISTINCT FROM app.current_organization_id()
    OR current_setting('app.knowledge_model_protocol',true) IS DISTINCT FROM 'v1' THEN
    RAISE EXCEPTION 'MODEL_RUNTIME_REQUIRED' USING ERRCODE='42501';END IF;
  IF c.job_id IS NOT NULL THEN
    PERFORM 1 FROM ai.model_jobs WHERE organization_id=c.organization_id and id=c.job_id FOR SHARE NOWAIT;
    IF NOT ai.model_job_admitted(c.job_id) THEN RAISE EXCEPTION 'MODEL_JOB_CLOSED' USING ERRCODE='EN120';END IF;
    SELECT * INTO j FROM ai.model_jobs WHERE organization_id=c.organization_id and id=c.job_id;
    IF c.max_input_tokens>j.max_input_tokens OR c.max_output_tokens>j.max_output_tokens THEN RAISE EXCEPTION 'MODEL_JOB_LIMIT' USING ERRCODE='EN120';END IF;
    IF c.state='accepted' AND(j.spent_micros>j.max_cost_micros OR j.used_tokens>j.max_total_tokens) THEN RAISE EXCEPTION 'MODEL_JOB_LIMIT' USING ERRCODE='EN120';END IF;
    IF j.kind='qualification' THEN
      is_qualification:=true;
      IF c.qualification_id<>j.qualification_id OR c.approval_id IS NOT NULL OR c.classification<>'public' THEN RAISE EXCEPTION 'MODEL_QUALIFICATION_REQUEST' USING ERRCODE='EN120';END IF;
    ELSIF c.approval_id IS DISTINCT FROM j.approval_id THEN RAISE EXCEPTION 'MODEL_APPROVAL_REQUIRED' USING ERRCODE='EN120';END IF;
    IF j.kind='document_embed' THEN
      IF c.purpose<>'embed' OR NOT EXISTS(SELECT 1 FROM knowledge.documents d JOIN knowledge.sources s ON s.organization_id=d.organization_id and s.id=d.source_id
        WHERE d.organization_id=j.organization_id and d.id=j.document_id and d.state='searchable' and d.superseded_at is null and s.state='active' and s.id IN(SELECT knowledge.readable_source_ids(j.requester_membership_id)))
        OR EXISTS(SELECT 1 FROM ai.model_call_inputs i WHERE i.organization_id=c.organization_id and i.call_id=c.id and i.kind='chunk' and NOT EXISTS(SELECT 1 FROM knowledge.chunks ch WHERE ch.organization_id=i.organization_id and ch.id=i.input_id and ch.document_id=j.document_id)) THEN RAISE EXCEPTION 'MODEL_DOCUMENT_UNREADABLE' USING ERRCODE='EN120';END IF;
    ELSIF j.kind='answer' THEN
      IF NOT EXISTS(SELECT 1 FROM knowledge.answers asked WHERE asked.organization_id=j.organization_id and asked.id=j.answer_id and asked.requester_membership_id=j.requester_membership_id and(asked.state in('queued','running')or(c.state='accepted' and asked.state='answered'))) THEN RAISE EXCEPTION 'MODEL_ANSWER_UNREADABLE' USING ERRCODE='EN120';END IF;
    END IF;
  ELSE
    IF NOT ai.run_input_admitted(c.run_id) OR NOT ai.run_inputs_readable(c.run_id,app.current_membership_id()) THEN RAISE EXCEPTION 'MODEL_RUN_CLOSED' USING ERRCODE='EN119';END IF;
    SELECT * INTO r FROM ai.agent_runs WHERE organization_id=c.organization_id and id=c.run_id FOR SHARE NOWAIT;
    IF NOT FOUND OR r.status<>'running' OR NOT EXISTS(SELECT 1 FROM ai.execution_steps s WHERE s.organization_id=c.organization_id and s.id=c.step_id and s.run_id=r.id and s.kind='model_turn' and s.state='in_flight') THEN
      RAISE EXCEPTION 'MODEL_RUN_STEP_REQUIRED' USING ERRCODE='EN120';END IF;
    IF knowledge.class_rank(c.classification)<knowledge.class_rank(r.effective_classification) THEN RAISE EXCEPTION 'MODEL_RUN_CLASS_RAISED' USING ERRCODE='EN120';END IF;
    IF c.state in('prepared','dispatched') AND EXISTS(SELECT 1 FROM ai.model_call_attempts prior WHERE prior.organization_id=c.organization_id and prior.run_id=c.run_id and prior.id<>c.id and prior.state in('dispatched','unknown')) THEN RAISE EXCEPTION 'MODEL_RUN_RESPONSE_UNCONFIRMED' USING ERRCODE='EN120';END IF;
    IF c.state='accepted' AND(r.cost_micros>r.max_cost_micros OR r.input_tokens::bigint+r.output_tokens::bigint>r.max_total_tokens) THEN RAISE EXCEPTION 'MODEL_RUN_LIMIT' USING ERRCODE='EN120';END IF;
  END IF;
  SELECT * INTO q FROM ai.model_operation_qualifications WHERE organization_id=c.organization_id and id=c.qualification_id FOR SHARE NOWAIT;
  IF NOT FOUND OR q.profile_id<>c.profile_id OR q.profile_version<>c.profile_version OR q.purpose<>c.purpose THEN RAISE EXCEPTION 'MODEL_QUALIFICATION_REQUIRED' USING ERRCODE='EN120';END IF;
  SELECT * INTO p FROM ai.model_profiles WHERE organization_id=c.organization_id and id=c.profile_id FOR SHARE NOWAIT;
  IF NOT FOUND OR p.version<>c.profile_version OR NOT(c.purpose=ANY(p.allowed_purposes)) OR c.max_input_tokens>(p.limits->>'maxInputTokens')::integer OR c.max_output_tokens>(p.limits->>'maxOutputTokens')::integer THEN RAISE EXCEPTION 'MODEL_PROFILE_CHANGED' USING ERRCODE='EN120';END IF;
  IF is_qualification THEN
    IF q.state<>'requested' OR p.status<>'probing' THEN RAISE EXCEPTION 'MODEL_QUALIFICATION_REQUEST' USING ERRCODE='EN120';END IF;
  ELSE
    IF q.state<>'passed' OR p.status<>'active' THEN RAISE EXCEPTION 'MODEL_QUALIFICATION_REQUIRED' USING ERRCODE='EN120';END IF;
    SELECT * INTO a FROM ai.model_workload_approvals WHERE organization_id=c.organization_id and id=c.approval_id FOR SHARE NOWAIT;
    IF NOT FOUND OR a.revoked_at IS NOT NULL OR a.expires_at<=clock_timestamp() OR NOT(c.purpose=ANY(a.purposes))
      OR knowledge.class_rank(c.classification)>knowledge.class_rank(a.max_classification)
      OR c.max_input_tokens>a.max_input_tokens OR c.max_output_tokens>a.max_output_tokens
      OR NOT EXISTS(SELECT 1 FROM ai.model_workload_profiles b WHERE b.organization_id=c.organization_id and b.approval_id=a.id and b.qualification_id=q.id)
      OR(c.run_id IS NOT NULL and a.kind<>'agent_context') THEN RAISE EXCEPTION 'MODEL_APPROVAL_REQUIRED' USING ERRCODE='EN120';END IF;
  END IF;
  IF c.state='accepted' AND(c.input_tokens>c.max_input_tokens OR c.output_tokens>c.max_output_tokens) THEN RAISE EXCEPTION 'MODEL_CALL_LIMIT' USING ERRCODE='EN120';END IF;
END $$;
