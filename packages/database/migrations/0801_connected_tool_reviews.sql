-- FLAGGED FOR HUMAN SECURITY REVIEW
-- CONNECT-03, AGENT-16. 0412 holds a publish review to the higher risk level, and so to a second person, when
-- the reviewed assistant may send email or hand work on. A connected server's tool that changes something is the
-- same kind of grant, and its name carries its kind (packages/domain/src/connected-tools.ts). This adds that one
-- rule beside 0412's own function and leaves that function as it is. It can only refuse. No new table, grant,
-- role, policy or definer function.
CREATE FUNCTION studio.guard_review_connected_tools() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE reviewed_spec jsonb;
BEGIN
 IF TG_RELID<>'studio.publish_reviews'::regclass OR TG_OP<>'INSERT' THEN
   RAISE EXCEPTION 'REVIEW_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
 IF NEW.subject_kind<>'agent_draft' OR NEW.risk_level='elevated' THEN RETURN NEW;END IF;
 SELECT i.spec_canonical::jsonb INTO reviewed_spec FROM studio.simulation_inputs i
   WHERE i.organization_id=NEW.organization_id AND i.simulation_run_id=NEW.simulation_run_id;
 IF jsonb_typeof(reviewed_spec->'tools'->'allow') IS DISTINCT FROM 'array' OR EXISTS(
   SELECT 1 FROM jsonb_array_elements_text(reviewed_spec->'tools'->'allow') tool WHERE tool LIKE 'mcp.change.%') THEN
   RAISE EXCEPTION 'REVIEW_RISK_DOWNGRADE' USING ERRCODE='EN412';END IF;
 RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION studio.guard_review_connected_tools() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER publish_reviews_connected_tools BEFORE INSERT ON studio.publish_reviews
 FOR EACH ROW EXECUTE FUNCTION studio.guard_review_connected_tools();
