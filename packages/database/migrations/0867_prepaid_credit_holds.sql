-- FLAGGED FOR HUMAN SECURITY REVIEW: prepaid credit admission (ADR-051).
-- A hosted model call may start only after a hold on the organization's prepaid credit is taken, in the same
-- locked step that checks the balance less every open hold. No role reads or writes the holds directly: the
-- one function below is the only way in, and it can only refuse or take a hold of a bounded size. Worker
-- logins are mapped through app.tier_session_user(), as every migration after 0700 must.
CREATE TABLE billing.credit_holds (
  organization_id uuid NOT NULL REFERENCES org.organizations(id),
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  amount_microcredits bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  CONSTRAINT credit_holds_pk PRIMARY KEY (organization_id, id),
  CONSTRAINT credit_holds_amount CHECK (amount_microcredits > 0 AND amount_microcredits <= 1000000000000),
  CONSTRAINT credit_holds_window CHECK (expires_at > created_at AND expires_at <= created_at + interval '1 hour')
);
--> statement-breakpoint
CREATE INDEX credit_holds_open_idx ON billing.credit_holds (organization_id, expires_at);
--> statement-breakpoint
ALTER TABLE billing.credit_holds ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE billing.credit_holds FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON billing.credit_holds FROM PUBLIC;
--> statement-breakpoint
-- Only the definer function below touches holds, and only for the organization in scope.
CREATE POLICY credit_holds_scope ON billing.credit_holds TO ensemus_migrator
  USING (app.tier_session_user() IN ('ensemus_app','ensemus_agent') AND organization_id = app.current_organization_id()
    AND organization_id::text = current_setting('billing.entitlement_org', true))
  WITH CHECK (app.tier_session_user() IN ('ensemus_app','ensemus_agent') AND organization_id = app.current_organization_id()
    AND organization_id::text = current_setting('billing.entitlement_org', true));
--> statement-breakpoint
CREATE FUNCTION billing.admit_prepaid_call(p_hold bigint, p_seconds integer)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE
  previous_scope text := current_setting('billing.entitlement_org', true);
  org_id uuid := app.current_organization_id();
  balance bigint;
  held bigint;
  admitted boolean := false;
BEGIN
  IF current_user <> 'ensemus_migrator' OR app.tier_session_user() NOT IN ('ensemus_app','ensemus_agent') OR org_id IS NULL THEN
    RAISE EXCEPTION 'PREPAID_ADMISSION_TARGET' USING ERRCODE = '42501'; END IF;
  IF p_hold IS NULL OR p_hold <= 0 OR p_hold > 1000000000000 OR p_seconds IS NULL OR p_seconds < 60 OR p_seconds > 3600 THEN
    RAISE EXCEPTION 'PREPAID_ADMISSION_INPUT' USING ERRCODE = '22023'; END IF;
  -- The same bounded scope the entitlement read uses (0509): its policies apply only while it is set.
  PERFORM set_config('billing.entitlement_org', org_id::text, true);
  IF app.current_actor_type() IS DISTINCT FROM 'service' THEN
    IF app.current_actor_type() IS NULL OR app.current_actor_type() NOT IN ('user','agent','delegated') OR NOT EXISTS (
      SELECT 1 FROM org.memberships m WHERE m.organization_id = org_id AND m.id = app.current_membership_id()
        AND m.user_id = app.current_user_id() AND m.status = 'active'
    ) THEN RAISE EXCEPTION 'PREPAID_ADMISSION_PERSON' USING ERRCODE = '42501'; END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM org.organizations o WHERE o.id = org_id AND o.lifecycle = 'active'
      AND o.commercial_mode = 'cloud') THEN
    -- One admission at a time per organization, until this transaction ends: two calls cannot both count
    -- the same credit. Usage settling only lowers the balance, so it can only make this stricter.
    PERFORM pg_advisory_xact_lock(hashtextextended('billing.prepaid_admission:' || org_id::text, 0));
    SELECT a.balance_microcredits INTO balance FROM billing.credit_accounts a WHERE a.organization_id = org_id;
    SELECT coalesce(sum(h.amount_microcredits), 0) INTO held FROM billing.credit_holds h
      WHERE h.organization_id = org_id AND h.expires_at > clock_timestamp();
    IF balance IS NOT NULL AND balance - held >= p_hold THEN
      DELETE FROM billing.credit_holds h
        WHERE h.organization_id = org_id AND h.expires_at <= clock_timestamp() - interval '1 day';
      INSERT INTO billing.credit_holds (organization_id, amount_microcredits, created_at, expires_at)
        VALUES (org_id, p_hold, clock_timestamp(), clock_timestamp() + make_interval(secs => p_seconds));
      admitted := true;
    END IF;
  END IF;
  PERFORM set_config('billing.entitlement_org', coalesce(previous_scope, ''), true);
  RETURN admitted;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('billing.entitlement_org', coalesce(previous_scope, ''), true);
  RAISE;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.admit_prepaid_call(bigint, integer) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION billing.admit_prepaid_call(bigint, integer) TO ensemus_app;
--> statement-breakpoint
DO $migration$
BEGIN
  IF has_table_privilege('ensemus_app', 'billing.credit_holds', 'SELECT')
    OR has_table_privilege('ensemus_app', 'billing.credit_holds', 'INSERT')
    OR has_table_privilege('public', 'billing.credit_holds', 'SELECT,INSERT,UPDATE,DELETE')
    OR has_function_privilege('public', 'billing.admit_prepaid_call(bigint, integer)', 'EXECUTE')
    OR NOT lifecycle.retained_table('billing', 'credit_holds')
    OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'billing.credit_holds'::regclass
      AND relrowsecurity AND relforcerowsecurity) THEN
    RAISE EXCEPTION 'PREPAID_HOLDS_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
