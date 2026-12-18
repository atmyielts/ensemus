-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-059. Assistant memory is the company's verified facts (ADR-029). A person who may review facts asks
-- for one to be forgotten; the platform worker deletes it through the one path that may delete a fact
-- (0201 service_delete), where legal holds still apply (0515). The request is the record that it was asked
-- for, by whom, and what came of it.
--   ensemus_app (web)    an owner or admin, themself, asks and reads requests.
--   ensemus_worker       the platform worker reads requests and settles them once.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."memory_forget_requests" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"fact_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"requested_by_membership_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"result_code" text,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "memory_forget_requests_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "memory_forget_requests_check" CHECK (char_length("work"."memory_forget_requests"."reason") between 1 and 500
		and "work"."memory_forget_requests"."status" in ('pending','forgotten','refused')
		and ("work"."memory_forget_requests"."status" = 'pending') = ("work"."memory_forget_requests"."settled_at" is null)
		and ("work"."memory_forget_requests"."result_code" is null or "work"."memory_forget_requests"."result_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
ALTER TABLE "work"."memory_forget_requests" ADD CONSTRAINT "memory_forget_requests_person_fk" FOREIGN KEY ("organization_id","requested_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- One open request per fact.
CREATE UNIQUE INDEX "memory_forget_requests_open_idx" ON "work"."memory_forget_requests" USING btree ("organization_id","fact_id") WHERE "work"."memory_forget_requests"."status" = 'pending';
--> statement-breakpoint
ALTER TABLE work.memory_forget_requests ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.memory_forget_requests FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.memory_forget_requests TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, result_code, settled_at) ON work.memory_forget_requests TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.memory_forget_requests TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY forget_read ON work.memory_forget_requests AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY forget_birth ON work.memory_forget_requests AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND requested_by_membership_id = app.current_membership_id()
    AND status = 'pending' AND result_code IS NULL AND settled_at IS NULL);
--> statement-breakpoint
CREATE POLICY forget_settle ON work.memory_forget_requests AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND status = 'pending')
  WITH CHECK (app.is_platform_worker() AND status IN ('forgotten','refused') AND settled_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.memory_forget_requests AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_memory_forget() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.memory_forget_requests'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'MEMORY_FORGET_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - ARRAY['status','result_code','settled_at']) IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','result_code','settled_at'])
    OR OLD.status <> 'pending' THEN
    RAISE EXCEPTION 'MEMORY_FORGET_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_memory_forget() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER memory_forget_requests_00_guard BEFORE UPDATE ON work.memory_forget_requests
  FOR EACH ROW EXECUTE FUNCTION work.guard_memory_forget();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.memory_forget_requests']);
