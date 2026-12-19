-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-062. Richer approvals on top of WORK-05, which still binds one exact action to one named approver.
--   approval_policies    a company's choice of which steps need a second person. Off unless set.
--   approval_cosigns     a second person, not the approver, agreeing to the exact action (its hash).
--   approval_allowances  an approver's own "approve steps like this for a day": one tool, one target, at
--                        most 24 hours and 20 uses. The platform worker applies it through the same checks.
--   ensemus_app (web)    an owner or admin sets the policy; any active person co-signs as themself; an
--                        approver makes and ends their own allowances.
--   ensemus_worker       the platform worker reads allowances and counts their uses.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."approval_policies" (
	"organization_id" uuid NOT NULL,
	"two_person_tools" text[] DEFAULT '{}'::text[] NOT NULL,
	"updated_by_membership_id" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "approval_policies_pk" PRIMARY KEY("organization_id"),
	CONSTRAINT "approval_policies_check" CHECK (cardinality("work"."approval_policies"."two_person_tools") <= 50)
);
--> statement-breakpoint
CREATE TABLE "work"."approval_cosigns" (
	"organization_id" uuid NOT NULL,
	"approval_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"action_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "approval_cosigns_pk" PRIMARY KEY("organization_id","approval_id","membership_id")
);
--> statement-breakpoint
CREATE TABLE "work"."approval_allowances" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"approver_membership_id" uuid NOT NULL,
	"tool_name" text NOT NULL,
	"target_ref" text,
	"from_approval_id" uuid NOT NULL,
	"uses" integer DEFAULT 0 NOT NULL,
	"max_uses" integer DEFAULT 20 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone,
	CONSTRAINT "approval_allowances_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "approval_allowances_check" CHECK ("work"."approval_allowances"."expires_at" <= "work"."approval_allowances"."created_at" + interval '1 day'
		and "work"."approval_allowances"."max_uses" between 1 and 20
		and "work"."approval_allowances"."uses" between 0 and "work"."approval_allowances"."max_uses")
);
--> statement-breakpoint
ALTER TABLE "work"."approval_policies" ADD CONSTRAINT "approval_policies_person_fk" FOREIGN KEY ("organization_id","updated_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."approval_cosigns" ADD CONSTRAINT "approval_cosigns_approval_fk" FOREIGN KEY ("organization_id","approval_id") REFERENCES "work"."approvals"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."approval_cosigns" ADD CONSTRAINT "approval_cosigns_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."approval_allowances" ADD CONSTRAINT "approval_allowances_person_fk" FOREIGN KEY ("organization_id","approver_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."approval_allowances" ADD CONSTRAINT "approval_allowances_from_fk" FOREIGN KEY ("organization_id","from_approval_id") REFERENCES "work"."approvals"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "approval_allowances_live_idx" ON "work"."approval_allowances" USING btree ("organization_id","approver_membership_id","tool_name","expires_at");
--> statement-breakpoint
ALTER TABLE work.approval_policies ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.approval_policies FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.approval_cosigns ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.approval_cosigns FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.approval_allowances ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.approval_allowances FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- Policy: everyone reads it (a decision checks it); an admin sets it.
GRANT SELECT, INSERT ON work.approval_policies TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (two_person_tools, updated_by_membership_id, updated_at) ON work.approval_policies TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.approval_policies TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY admin_write ON work.approval_policies AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY admin_change ON work.approval_policies AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin())
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON work.approval_policies AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
-- Co-signs: a person co-signs only as themself, never as the approval's own approver, and never changes it.
GRANT SELECT, INSERT ON work.approval_cosigns TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.approval_cosigns TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY cosign_birth ON work.approval_cosigns AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND membership_id = app.current_membership_id()
    AND EXISTS (SELECT 1 FROM work.approvals a WHERE a.organization_id = approval_cosigns.organization_id
      AND a.id = approval_cosigns.approval_id AND a.status = 'pending'
      AND a.approver_membership_id <> approval_cosigns.membership_id
      AND a.action_hash = approval_cosigns.action_hash));
--> statement-breakpoint
CREATE POLICY agent_none ON work.approval_cosigns AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
-- Allowances: an approver makes and ends their own; the platform worker reads them and counts uses.
GRANT SELECT, INSERT ON work.approval_allowances TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (uses, ended_at) ON work.approval_allowances TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.approval_allowances TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY allowance_read ON work.approval_allowances AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker()
    OR (app.is_active_web_person() AND approver_membership_id = app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY allowance_birth ON work.approval_allowances AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND approver_membership_id = app.current_membership_id()
    AND uses = 0 AND ended_at IS NULL AND expires_at <= now() + interval '1 day'
    AND EXISTS (SELECT 1 FROM work.approvals a WHERE a.organization_id = approval_allowances.organization_id
      AND a.id = approval_allowances.from_approval_id AND a.status = 'approved'
      AND a.approver_membership_id = approval_allowances.approver_membership_id
      AND a.tool_name = approval_allowances.tool_name));
--> statement-breakpoint
CREATE POLICY allowance_change ON work.approval_allowances AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (ended_at IS NULL AND (app.is_platform_worker()
    OR (app.is_active_web_person() AND approver_membership_id = app.current_membership_id())))
  WITH CHECK (app.is_platform_worker()
    OR (app.is_active_web_person() AND approver_membership_id = app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY agent_none ON work.approval_allowances AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_approval_allowance() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.approval_allowances'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'ALLOWANCE_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - ARRAY['uses','ended_at']) IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['uses','ended_at'])
    OR NEW.uses < OLD.uses OR NEW.uses > OLD.uses + 1
    -- Only the worker counts a use; a person can only end it.
    OR (NEW.uses <> OLD.uses AND NOT (session_user = 'ensemus_worker')) THEN
    RAISE EXCEPTION 'ALLOWANCE_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_approval_allowance() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER approval_allowances_00_guard BEFORE UPDATE ON work.approval_allowances
  FOR EACH ROW EXECUTE FUNCTION work.guard_approval_allowance();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.approval_cosigns','work.approval_allowances','work.approval_policies']);
