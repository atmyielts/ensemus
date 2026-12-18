-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-056. Saved example tasks for an assistant draft, and trials of them against the draft and the version
-- published now. A trial keeps both specs as they were when it was asked for, so what was compared cannot
-- change underneath it.
--   ensemus_app (web)    an owner or admin, themself, saves and removes examples and asks for trials, and
--                        reads both. Nobody else does.
--   ensemus_worker       the platform worker reads queued trials and records their results, once.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."assistant_examples" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"agent_draft_id" uuid NOT NULL,
	"example" jsonb NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assistant_examples_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "assistant_examples_size_check" CHECK (jsonb_typeof("work"."assistant_examples"."example") = 'object'
		and octet_length("work"."assistant_examples"."example"::text) <= 8192)
);
--> statement-breakpoint
CREATE TABLE "work"."example_trials" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"agent_draft_id" uuid NOT NULL,
	"draft_spec" jsonb NOT NULL,
	"draft_spec_sha256" text NOT NULL,
	"published_version_id" uuid,
	"published_spec" jsonb,
	"published_spec_sha256" text,
	"examples" jsonb NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"results" jsonb,
	"requested_by_membership_id" uuid NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "example_trials_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "example_trials_sha_check" CHECK ("work"."example_trials"."draft_spec_sha256" ~ '^[0-9a-f]{64}$'
		and ("work"."example_trials"."published_spec_sha256" is null or "work"."example_trials"."published_spec_sha256" ~ '^[0-9a-f]{64}$')
		and ("work"."example_trials"."published_version_id" is null) = ("work"."example_trials"."published_spec" is null)),
	CONSTRAINT "example_trials_size_check" CHECK (octet_length("work"."example_trials"."draft_spec"::text) <= 65536
		and coalesce(octet_length("work"."example_trials"."published_spec"::text), 0) <= 65536
		and octet_length("work"."example_trials"."examples"::text) <= 200000
		and coalesce(octet_length("work"."example_trials"."results"::text), 0) <= 200000),
	CONSTRAINT "example_trials_status_check" CHECK ("work"."example_trials"."status" in ('queued','done','errored')
		and ("work"."example_trials"."status" = 'queued') = ("work"."example_trials"."finished_at" is null)
		and ("work"."example_trials"."status" <> 'done' or "work"."example_trials"."results" is not null))
);
--> statement-breakpoint
ALTER TABLE "work"."assistant_examples" ADD CONSTRAINT "assistant_examples_draft_fk" FOREIGN KEY ("organization_id","agent_draft_id") REFERENCES "studio"."agent_drafts"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."assistant_examples" ADD CONSTRAINT "assistant_examples_person_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."example_trials" ADD CONSTRAINT "example_trials_draft_fk" FOREIGN KEY ("organization_id","agent_draft_id") REFERENCES "studio"."agent_drafts"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."example_trials" ADD CONSTRAINT "example_trials_person_fk" FOREIGN KEY ("organization_id","requested_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "assistant_examples_draft_idx" ON "work"."assistant_examples" USING btree ("organization_id","agent_draft_id");
--> statement-breakpoint
CREATE INDEX "example_trials_draft_idx" ON "work"."example_trials" USING btree ("organization_id","agent_draft_id","requested_at");
--> statement-breakpoint
CREATE INDEX "example_trials_queued_idx" ON "work"."example_trials" USING btree ("organization_id","status");
--> statement-breakpoint
ALTER TABLE work.assistant_examples ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.assistant_examples FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.example_trials ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.example_trials FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON work.assistant_examples TO ensemus_app;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.example_trials TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, results, finished_at) ON work.example_trials TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.assistant_examples TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY admin_only ON work.assistant_examples AS RESTRICTIVE TO ensemus_app
  USING (app.is_active_web_admin())
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.example_trials TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY trial_read ON work.example_trials AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY trial_birth ON work.example_trials AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND requested_by_membership_id = app.current_membership_id()
    AND status = 'queued' AND results IS NULL AND finished_at IS NULL);
--> statement-breakpoint
CREATE POLICY trial_result ON work.example_trials AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND status = 'queued')
  WITH CHECK (app.is_platform_worker() AND status IN ('done','errored') AND finished_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.assistant_examples AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_none ON work.example_trials AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_example_trial() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.example_trials'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'EXAMPLE_TRIAL_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - ARRAY['status','results','finished_at']) IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','results','finished_at'])
    OR OLD.status <> 'queued' THEN
    RAISE EXCEPTION 'EXAMPLE_TRIAL_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_example_trial() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER example_trials_00_guard BEFORE UPDATE ON work.example_trials
  FOR EACH ROW EXECUTE FUNCTION work.guard_example_trial();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.example_trials','work.assistant_examples']);
