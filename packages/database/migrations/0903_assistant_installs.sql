-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-055. Which ready-made department assistants a company installed, and what each install made: one
-- unpublished assistant draft and its paused starter rules. The record grants nothing; the draft and the
-- rules keep their own rules (ADR-031, ADR-053).
--   ensemus_app (web)    an owner or admin, themself, installs and removes. Only they read the record.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."assistant_installs" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"template_key" text NOT NULL,
	"template_version" text NOT NULL,
	"agent_draft_id" uuid,
	"rule_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"installed_by_membership_id" uuid NOT NULL,
	"status" text DEFAULT 'installed' NOT NULL,
	"installed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"removed_at" timestamp with time zone,
	CONSTRAINT "assistant_installs_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "assistant_installs_key_check" CHECK ("work"."assistant_installs"."template_key" ~ '^[a-z][a-z0-9_]{1,63}$'
		and "work"."assistant_installs"."template_version" ~ '^[0-9]+\.[0-9]+\.[0-9]+$'
		and cardinality("work"."assistant_installs"."rule_ids") <= 10),
	CONSTRAINT "assistant_installs_status_check" CHECK ("work"."assistant_installs"."status" in ('installed','removed')
		and ("work"."assistant_installs"."status" = 'removed') = ("work"."assistant_installs"."removed_at" is not null))
);
--> statement-breakpoint
ALTER TABLE "work"."assistant_installs" ADD CONSTRAINT "assistant_installs_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."assistant_installs" ADD CONSTRAINT "assistant_installs_person_fk" FOREIGN KEY ("organization_id","installed_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- One live install of a template per company.
CREATE UNIQUE INDEX "assistant_installs_live_idx" ON "work"."assistant_installs" USING btree ("organization_id","template_key") WHERE "work"."assistant_installs"."status" = 'installed';
--> statement-breakpoint
ALTER TABLE work.assistant_installs ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.assistant_installs FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.assistant_installs TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (agent_draft_id, rule_ids, status, removed_at) ON work.assistant_installs TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.assistant_installs TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY admin_only ON work.assistant_installs AS RESTRICTIVE TO ensemus_app
  USING (app.is_active_web_admin()) WITH CHECK (app.is_active_web_admin());
--> statement-breakpoint
CREATE POLICY install_birth ON work.assistant_installs AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (installed_by_membership_id = app.current_membership_id() AND status = 'installed'
    AND removed_at IS NULL AND agent_draft_id IS NULL AND cardinality(rule_ids) = 0);
--> statement-breakpoint
-- Filled once, then removed once. A removed install never comes back; installing again makes a new one.
CREATE POLICY install_progress ON work.assistant_installs AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (status = 'installed') WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY agent_none ON work.assistant_installs AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_assistant_install() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.assistant_installs'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'ASSISTANT_INSTALL_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - ARRAY['agent_draft_id','rule_ids','status','removed_at'])
      IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['agent_draft_id','rule_ids','status','removed_at'])
    OR (OLD.agent_draft_id IS NOT NULL AND NEW.agent_draft_id IS DISTINCT FROM OLD.agent_draft_id) THEN
    RAISE EXCEPTION 'ASSISTANT_INSTALL_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_assistant_install() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER assistant_installs_00_guard BEFORE UPDATE ON work.assistant_installs
  FOR EACH ROW EXECUTE FUNCTION work.guard_assistant_install();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.assistant_installs']);
