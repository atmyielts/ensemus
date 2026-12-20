-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-064. Retrying an assistant run that stopped on a temporary problem. One chain per original run: how
-- many times it was tried again, what the last try was, and whether its person has had the summary. The
-- platform worker alone writes it, and starts each retry as the run's own person through the ordinary run
-- start, with every check, only while a waiting chain names that person, work and version.
--   ensemus_app (web)    a person reads chains for runs they started; an owner or admin reads all.
--   ensemus_worker       the platform worker makes and moves chains.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."run_retry_chains" (
	"organization_id" uuid NOT NULL,
	"original_run_id" uuid NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"agent_version_id" uuid NOT NULL,
	"initiator_membership_id" uuid NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_run_id" uuid NOT NULL,
	"status" text DEFAULT 'waiting' NOT NULL,
	"next_attempt_at" timestamp with time zone,
	"last_stop_code" text,
	"result_code" text,
	"summary_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "run_retry_chains_pk" PRIMARY KEY("organization_id","original_run_id"),
	CONSTRAINT "run_retry_chains_check" CHECK ("work"."run_retry_chains"."attempts" between 0 and 2
		and "work"."run_retry_chains"."status" in ('waiting','running','succeeded','gave_up')
		and ("work"."run_retry_chains"."status" = 'waiting') = ("work"."run_retry_chains"."next_attempt_at" is not null)
		and ("work"."run_retry_chains"."last_stop_code" is null or "work"."run_retry_chains"."last_stop_code" ~ '^[A-Z_]{1,40}$')
		and ("work"."run_retry_chains"."result_code" is null or "work"."run_retry_chains"."result_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
ALTER TABLE "work"."run_retry_chains" ADD CONSTRAINT "run_retry_chains_person_fk" FOREIGN KEY ("organization_id","initiator_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "run_retry_chains_last_idx" ON "work"."run_retry_chains" USING btree ("organization_id","last_run_id");
--> statement-breakpoint
CREATE INDEX "run_retry_chains_due_idx" ON "work"."run_retry_chains" USING btree ("organization_id","status","next_attempt_at");
--> statement-breakpoint
ALTER TABLE work.run_retry_chains ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.run_retry_chains FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.run_retry_chains TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (attempts, last_run_id, status, next_attempt_at, last_stop_code, result_code, summary_sent_at, updated_at) ON work.run_retry_chains TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.run_retry_chains TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY chain_read ON work.run_retry_chains AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR app.is_active_web_admin()
    OR (app.is_active_web_person() AND initiator_membership_id = app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY chain_write ON work.run_retry_chains AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_platform_worker() AND attempts = 0 AND status = 'waiting' AND summary_sent_at IS NULL);
--> statement-breakpoint
CREATE POLICY chain_move ON work.run_retry_chains AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker()) WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY agent_none ON work.run_retry_chains AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_run_retry_chain() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.run_retry_chains'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'RETRY_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF NEW.organization_id <> OLD.organization_id OR NEW.original_run_id <> OLD.original_run_id
    OR NEW.work_unit_id <> OLD.work_unit_id OR NEW.agent_version_id <> OLD.agent_version_id
    OR NEW.initiator_membership_id <> OLD.initiator_membership_id OR NEW.created_at <> OLD.created_at
    OR NEW.attempts < OLD.attempts OR NEW.attempts > OLD.attempts + 1
    OR OLD.status IN ('succeeded','gave_up') AND (NEW.status <> OLD.status OR NEW.attempts <> OLD.attempts) THEN
    RAISE EXCEPTION 'RETRY_CHAIN_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_run_retry_chain() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER run_retry_chains_00_guard BEFORE UPDATE ON work.run_retry_chains
  FOR EACH ROW EXECUTE FUNCTION work.guard_run_retry_chain();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.run_retry_chains']);
