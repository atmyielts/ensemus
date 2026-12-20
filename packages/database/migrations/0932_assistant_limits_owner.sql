-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-074. governance.policy_bundles holds what a company allows its assistants and where its data may go.
-- 0101 let every login of the application tier write it, so only the tenant was checked: a worker, an agent
-- or a key could have widened the limits it runs under. Nothing in the product wrote it until now. From
-- here a version is written only by an owner, at the web login, signed in and with a fresh second factor,
-- which is the rule of org.security_policies (0404).
--   1. No worker login passes, not even one acting for a person, and no agent, service or API key does.
--   2. A new version names the owner who wrote it.
--   3. A version once set aside never comes back. Going back to older limits is a new version.
-- The migrator and a superuser are not held here, as in 0404. Grants and policies stay as they are.
-- The name sorts after aa_retained_referent_*, so 0553 still answers first for a person who does not exist.
CREATE FUNCTION app.guard_policy_bundle() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog AS $$
BEGIN
  IF TG_RELID<>'governance.policy_bundles'::regclass OR TG_OP NOT IN ('INSERT','UPDATE') THEN
    RAISE EXCEPTION 'INTERACTIVE_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  IF app.tier_current_user() NOT IN ('ensemus_app','ensemus_agent')
    AND app.tier_session_user() NOT IN ('ensemus_app','ensemus_agent') THEN RETURN NEW;END IF;
  IF NEW.organization_id IS DISTINCT FROM app.current_organization_id() THEN
    RAISE EXCEPTION 'INTERACTIVE_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  -- The mapped name differs from the real one only for the worker logins.
  IF app.tier_session_user() IS DISTINCT FROM session_user
    OR app.tier_current_user() IS DISTINCT FROM current_user
    OR nullif(current_setting('app.api_key_id',true),'') IS NOT NULL THEN
    RAISE EXCEPTION 'POLICY_BUNDLE_OWNER_ONLY' USING ERRCODE='42501';END IF;
  IF NOT app.interactive_privilege_allowed('security_policy.change')
    OR (TG_OP='INSERT' AND NEW.created_by_membership_id IS DISTINCT FROM app.current_membership_id()) THEN
    RAISE EXCEPTION 'MFA_REQUIRED' USING ERRCODE='EN405';END IF;
  IF TG_OP='UPDATE' AND NEW.active AND NOT OLD.active THEN
    RAISE EXCEPTION 'POLICY_BUNDLE_SET_ASIDE' USING ERRCODE='42501';END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.guard_policy_bundle() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER policy_bundles_interactive BEFORE INSERT OR UPDATE ON governance.policy_bundles
  FOR EACH ROW EXECUTE FUNCTION app.guard_policy_bundle();
