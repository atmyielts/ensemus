-- FLAGGED FOR HUMAN SECURITY REVIEW
-- AGENT-16, threat SEC-007, ADR-028 FD-4 and FD-19. Where the agent worker keeps the result of an assistant's
-- checks. The table is 0100's own: forced row-level security, append-only for every role, SELECT alone for
-- ensemus_app and INSERT for ensemus_agent (0101), and already in the erasure and portability inventories.
-- This adds columns, what a row of this kind has to hold, who may write one, and one narrow read at the end.
ALTER TABLE ai.model_evaluations
  -- A check that stopped before any model was chosen names none.
  ALTER COLUMN profile_id DROP NOT NULL,
  ALTER COLUMN profile_version DROP NOT NULL,
  -- Historical identifiers of a retained record, with no foreign key, as 0552 settled for evidence.
  ADD COLUMN publish_review_id uuid,
  ADD COLUMN agent_draft_id uuid,
  ADD COLUMN spec_sha256 text,
  ADD COLUMN outcome_code text,
  ADD COLUMN attestation jsonb;
--> statement-breakpoint
ALTER TABLE ai.model_evaluations
  ADD CONSTRAINT model_evaluations_check_shape CHECK (
    CASE WHEN suite = 'assistant-checks' THEN
      publish_review_id IS NOT NULL AND agent_draft_id IS NOT NULL
      AND coalesce(spec_sha256 ~ '^[0-9a-f]{64}$', false)
      AND coalesce(outcome_code ~ '^[A-Z][A-Z0-9_]{1,63}$', false)
      -- A pass is never anything but a signed report. A stop has a code and no report.
      AND (attestation IS NOT NULL OR passed IS FALSE)
    ELSE
      profile_id IS NOT NULL AND profile_version IS NOT NULL AND publish_review_id IS NULL
      AND agent_draft_id IS NULL AND spec_sha256 IS NULL AND outcome_code IS NULL
      AND attestation IS NULL
    END),
  -- The row and the signed report in it say the same thing. Publishing trusts the signature and not this:
  -- this stops a row that the signature could never agree with from being written at all.
  ADD CONSTRAINT model_evaluations_attestation_bound CHECK (
    attestation IS NULL OR coalesce(
      octet_length(attestation::text) <= 262144
      AND profile_id IS NOT NULL AND profile_version IS NOT NULL AND report_sha256 IS NOT NULL
      AND attestation #>> '{report,organization_id}' = organization_id::text
      AND attestation #>> '{report,evaluation_id}' = id::text
      AND attestation #>> '{report,agent_draft_id}' = agent_draft_id::text
      AND attestation #>> '{report,spec_sha256}' = spec_sha256
      AND attestation #>> '{report,model,profile_id}' = profile_id::text
      AND attestation #>> '{report,model,profile_version}' = profile_version::text
      AND attestation #>> '{report,passed}' = passed::text, false));
--> statement-breakpoint
CREATE INDEX model_evaluations_review_idx
  ON ai.model_evaluations (organization_id, publish_review_id, created_at)
  WHERE publish_review_id IS NOT NULL;
--> statement-breakpoint
-- The grants already keep web out. This also ties every stored check to a request a person really made, for
-- this review, draft and definition, so not even the worker can write one that nobody asked for.
CREATE FUNCTION ai.guard_assistant_check() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $function$
BEGIN
  IF NEW.suite <> 'assistant-checks' THEN RETURN NEW; END IF;
  IF current_user <> 'ensemus_agent' OR session_user <> 'ensemus_agent'
    OR app.current_actor_type() IS DISTINCT FROM 'service'
    OR NEW.organization_id IS DISTINCT FROM app.current_organization_id() THEN
    RAISE EXCEPTION 'ASSISTANT_CHECK_WORKER_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM platform.domain_events e
    WHERE e.organization_id = NEW.organization_id
      AND e.aggregate_type = 'agent_evaluation' AND e.aggregate_id = NEW.id
      AND e.event_type = 'agent_evaluation.requested' AND e.actor_type = 'membership'
      AND e.payload ->> 'publish_review_id' = NEW.publish_review_id::text
      AND e.payload ->> 'agent_draft_id' = NEW.agent_draft_id::text
      AND e.payload ->> 'spec_sha256' = NEW.spec_sha256
  ) THEN
    RAISE EXCEPTION 'ASSISTANT_CHECK_REQUEST_REQUIRED' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $function$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION ai.guard_assistant_check() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER model_evaluations_assistant_check BEFORE INSERT ON ai.model_evaluations
  FOR EACH ROW EXECUTE FUNCTION ai.guard_assistant_check();
--> statement-breakpoint
-- The worker needs the exact definition that was rehearsed. 0738 keeps the rehearsal's own reader to the base
-- worker's login, and this does not widen it: the agent login may read one immutable rehearsal input, the one
-- named by the request it is answering, while the person who asked is still an active owner or administrator.
CREATE FUNCTION ai.assistant_check_reads(p_simulation uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path = pg_catalog AS $function$
  SELECT coalesce(session_user = 'ensemus_agent' AND current_user = 'ensemus_agent'
    AND app.current_actor_type() = 'service' AND EXISTS (
      SELECT 1 FROM platform.domain_events e JOIN org.memberships m
        ON m.organization_id = e.organization_id AND m.id = e.actor_id
        AND m.status = 'active' AND m.role IN ('owner','admin')
      WHERE e.organization_id = app.current_organization_id()
        AND e.aggregate_type = 'agent_evaluation'
        AND e.aggregate_id::text = current_setting('app.assistant_check_id', true)
        AND e.event_type = 'agent_evaluation.requested' AND e.actor_type = 'membership'
        AND e.payload ->> 'simulation_run_id' = p_simulation::text), false)
$function$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION ai.assistant_check_reads(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION ai.assistant_check_reads(uuid) TO ensemus_agent;
--> statement-breakpoint
CREATE POLICY simulation_inputs_assistant_check ON studio.simulation_inputs FOR SELECT TO ensemus_agent
  USING (organization_id = app.current_organization_id()
    AND ai.assistant_check_reads(simulation_run_id));
