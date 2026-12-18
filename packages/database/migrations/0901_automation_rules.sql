-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-053. Rules that act on work by themselves, and what sets them off.
--   ensemus_app (web)    an owner or admin, themself, makes, changes, pauses and removes rules, and reads
--                        what each did. Nobody else at the web tier sees a rule.
--   (no session)         a rule's own web address, by the SHA-256 of its secret, may add one webhook event
--                        for that rule and nothing else (rule_hook_birth). The same shape as ADR-027's
--                        public callback: the tenant comes from the rule's row, never from the request.
--   ensemus_worker       the platform worker reads rules and events, claims and settles firings, keeps its
--                        place in the company's events, and pauses a rule whose person left. It acts on work
--                        only as the rule's own person (delegated), through the ordinary rules.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."automation_rules" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"stop_code" text,
	"definition" jsonb NOT NULL,
	"source_text" text,
	"hook_token_sha256" text,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "automation_rules_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "automation_rules_name_check" CHECK (char_length("work"."automation_rules"."name") between 1 and 80),
	CONSTRAINT "automation_rules_status_check" CHECK ("work"."automation_rules"."status" in ('active','paused')
		and ("work"."automation_rules"."stop_code" is null or "work"."automation_rules"."stop_code" ~ '^[A-Z_]{1,40}$')),
	CONSTRAINT "automation_rules_definition_check" CHECK (jsonb_typeof("work"."automation_rules"."definition") = 'object'
		and octet_length("work"."automation_rules"."definition"::text) <= 8192),
	CONSTRAINT "automation_rules_source_check" CHECK ("work"."automation_rules"."source_text" is null or char_length("work"."automation_rules"."source_text") <= 300),
	CONSTRAINT "automation_rules_hook_check" CHECK ("work"."automation_rules"."hook_token_sha256" is null or "work"."automation_rules"."hook_token_sha256" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
CREATE TABLE "work"."automation_events" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"rule_id" uuid,
	"title" text,
	"sender" text,
	"detail" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "automation_events_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "automation_events_kind_check" CHECK ("work"."automation_events"."kind" in ('webhook','email_received')
		and ("work"."automation_events"."kind" <> 'webhook' or "work"."automation_events"."rule_id" is not null)),
	CONSTRAINT "automation_events_text_check" CHECK (("work"."automation_events"."title" is null or char_length("work"."automation_events"."title") <= 200)
		and ("work"."automation_events"."sender" is null or char_length("work"."automation_events"."sender") <= 320)
		and jsonb_typeof("work"."automation_events"."detail") = 'object' and octet_length("work"."automation_events"."detail"::text) <= 4096),
	CONSTRAINT "automation_events_status_check" CHECK ("work"."automation_events"."status" in ('pending','done','skipped')
		and ("work"."automation_events"."status" = 'pending') = ("work"."automation_events"."settled_at" is null))
);
--> statement-breakpoint
CREATE TABLE "work"."automation_firings" (
	"organization_id" uuid NOT NULL,
	"rule_id" uuid NOT NULL,
	"fire_key" text NOT NULL,
	"work_unit_id" uuid,
	"outcome" text DEFAULT 'claimed' NOT NULL,
	"result_code" text,
	"fired_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "automation_firings_pk" PRIMARY KEY("organization_id","rule_id","fire_key"),
	CONSTRAINT "automation_firings_key_check" CHECK (char_length("work"."automation_firings"."fire_key") between 1 and 120),
	CONSTRAINT "automation_firings_outcome_check" CHECK ("work"."automation_firings"."outcome" in ('claimed','done','refused')
		and ("work"."automation_firings"."outcome" = 'claimed') = ("work"."automation_firings"."settled_at" is null)
		and ("work"."automation_firings"."result_code" is null or "work"."automation_firings"."result_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
CREATE TABLE "work"."automation_cursors" (
	"organization_id" uuid NOT NULL,
	"events_after" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "automation_cursors_pk" PRIMARY KEY("organization_id")
);
--> statement-breakpoint
ALTER TABLE "work"."automation_rules" ADD CONSTRAINT "automation_rules_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."automation_rules" ADD CONSTRAINT "automation_rules_person_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."automation_events" ADD CONSTRAINT "automation_events_rule_fk" FOREIGN KEY ("organization_id","rule_id") REFERENCES "work"."automation_rules"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."automation_events" ADD CONSTRAINT "automation_events_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."automation_firings" ADD CONSTRAINT "automation_firings_rule_fk" FOREIGN KEY ("organization_id","rule_id") REFERENCES "work"."automation_rules"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."automation_cursors" ADD CONSTRAINT "automation_cursors_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "automation_rules_hook_idx" ON "work"."automation_rules" USING btree ("hook_token_sha256");
--> statement-breakpoint
CREATE INDEX "automation_events_pending_idx" ON "work"."automation_events" USING btree ("organization_id","status","received_at");
--> statement-breakpoint
CREATE INDEX "automation_firings_recent_idx" ON "work"."automation_firings" USING btree ("organization_id","rule_id","fired_at");
--> statement-breakpoint

ALTER TABLE work.automation_rules ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_rules FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_events ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_events FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_firings ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_firings FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_cursors ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.automation_cursors FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- The secret a rule's web address carries, as the request bound it. Nothing else reads this setting.
CREATE FUNCTION work.rule_hook_matches(p_hash text) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(p_hash IS NOT NULL AND app.is_web_login() AND app.current_actor_type() = 'service'
    AND p_hash = nullif(current_setting('app.rule_hook_token_hash', true), ''), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.rule_hook_matches(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.rule_hook_matches(text) TO ensemus_app;
--> statement-breakpoint

-- === Rules
GRANT SELECT, INSERT, DELETE ON work.automation_rules TO ensemus_app;
--> statement-breakpoint
-- Never who made it, and never its web address's secret: a rule always acts as the person who saved it.
GRANT UPDATE (name, status, stop_code, definition, source_text, version, updated_at) ON work.automation_rules TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.automation_rules TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
-- Before the tenant is bound, a rule's web address finds its one active rule, and only that.
CREATE POLICY hook_lookup ON work.automation_rules FOR SELECT TO ensemus_app
  USING (status = 'active' AND work.rule_hook_matches(hook_token_sha256));
--> statement-breakpoint
CREATE POLICY rule_read ON work.automation_rules AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR app.is_active_web_admin()
    OR (status = 'active' AND work.rule_hook_matches(hook_token_sha256)));
--> statement-breakpoint
CREATE POLICY rule_birth ON work.automation_rules AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id()
    AND status = 'active' AND stop_code IS NULL AND version = 1);
--> statement-breakpoint
CREATE POLICY rule_change ON work.automation_rules AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker())
  WITH CHECK (app.is_active_web_admin()
    OR (app.is_platform_worker() AND status = 'paused' AND stop_code IS NOT NULL));
--> statement-breakpoint
CREATE POLICY rule_removal ON work.automation_rules AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_active_web_admin());
--> statement-breakpoint
CREATE POLICY agent_none ON work.automation_rules AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === What set a rule off. A web address adds one; the platform worker adds emails and settles both.
GRANT SELECT, INSERT ON work.automation_events TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, settled_at) ON work.automation_events TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.automation_events TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
-- A rule's own address also sees what waits for its rule, so the cap below counts what is really there.
CREATE POLICY event_read ON work.automation_events AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR (status = 'pending' AND kind = 'webhook'
    AND EXISTS (SELECT 1 FROM work.automation_rules r
      WHERE r.organization_id = automation_events.organization_id AND r.id = automation_events.rule_id
        AND r.status = 'active' AND work.rule_hook_matches(r.hook_token_sha256))));
--> statement-breakpoint
CREATE POLICY event_progress ON work.automation_events AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND status = 'pending')
  WITH CHECK (app.is_platform_worker() AND status IN ('done','skipped'));
--> statement-breakpoint
-- Born pending. By the worker, or by one rule's own web address, for that rule, while it is active, and
-- while it has fewer than 100 waiting, so a leaked address cannot fill the table.
CREATE POLICY event_birth ON work.automation_events AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (status = 'pending' AND settled_at IS NULL AND (app.is_platform_worker()
    OR (kind = 'webhook' AND EXISTS (SELECT 1 FROM work.automation_rules r
      WHERE r.organization_id = automation_events.organization_id AND r.id = automation_events.rule_id
        AND r.status = 'active' AND work.rule_hook_matches(r.hook_token_sha256))
      AND (SELECT count(*) FROM work.automation_events waiting
        WHERE waiting.organization_id = automation_events.organization_id
          AND waiting.rule_id = automation_events.rule_id AND waiting.status = 'pending') < 100)));
--> statement-breakpoint
CREATE POLICY agent_none ON work.automation_events AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === What each rule did. Read by an admin; written by the worker alone.
GRANT SELECT, INSERT ON work.automation_firings TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (outcome, result_code, work_unit_id, settled_at) ON work.automation_firings TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.automation_firings TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY firing_read ON work.automation_firings AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR app.is_active_web_admin());
--> statement-breakpoint
CREATE POLICY firing_birth ON work.automation_firings AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_platform_worker() AND outcome = 'claimed' AND settled_at IS NULL);
--> statement-breakpoint
CREATE POLICY firing_settle ON work.automation_firings AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND outcome = 'claimed')
  WITH CHECK (app.is_platform_worker() AND outcome IN ('done','refused') AND settled_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.automation_firings AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === The worker's place in the company's events.
GRANT SELECT, INSERT, UPDATE (events_after, updated_at) ON work.automation_cursors TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.automation_cursors TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY worker_only ON work.automation_cursors AS RESTRICTIVE TO ensemus_app
  USING (app.is_platform_worker()) WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY agent_none ON work.automation_cursors AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- A rule's person and its web address never change; an event and a firing only move forward.
CREATE FUNCTION work.guard_automation_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP <> 'UPDATE' THEN RAISE EXCEPTION 'AUTOMATION_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_RELID = 'work.automation_rules'::regclass THEN
    IF NEW.organization_id <> OLD.organization_id OR NEW.id <> OLD.id
      OR NEW.created_by_membership_id <> OLD.created_by_membership_id
      OR NEW.hook_token_sha256 IS DISTINCT FROM OLD.hook_token_sha256 OR NEW.created_at <> OLD.created_at
      OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'AUTOMATION_RULE_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.automation_events'::regclass THEN
    IF (to_jsonb(NEW) - ARRAY['status','settled_at']) IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','settled_at'])
      OR OLD.status <> 'pending' THEN
      RAISE EXCEPTION 'AUTOMATION_EVENT_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.automation_firings'::regclass THEN
    IF (to_jsonb(NEW) - ARRAY['outcome','result_code','work_unit_id','settled_at'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['outcome','result_code','work_unit_id','settled_at'])
      OR OLD.outcome <> 'claimed' THEN
      RAISE EXCEPTION 'AUTOMATION_FIRING_FIXED' USING ERRCODE = '42501'; END IF;
  ELSE
    RAISE EXCEPTION 'AUTOMATION_GUARD_TARGET_INVALID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_automation_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER automation_rules_00_guard BEFORE UPDATE ON work.automation_rules
  FOR EACH ROW EXECUTE FUNCTION work.guard_automation_change();
--> statement-breakpoint
CREATE TRIGGER automation_events_00_guard BEFORE UPDATE ON work.automation_events
  FOR EACH ROW EXECUTE FUNCTION work.guard_automation_change();
--> statement-breakpoint
CREATE TRIGGER automation_firings_00_guard BEFORE UPDATE ON work.automation_firings
  FOR EACH ROW EXECUTE FUNCTION work.guard_automation_change();
--> statement-breakpoint

SELECT lifecycle.adopt_erasable_tables(ARRAY['work.automation_firings','work.automation_events',
  'work.automation_cursors','work.automation_rules']);
--> statement-breakpoint
DO $$ BEGIN
 IF has_column_privilege('ensemus_app', 'work.automation_rules', 'created_by_membership_id', 'UPDATE')
   OR has_column_privilege('ensemus_app', 'work.automation_rules', 'hook_token_sha256', 'UPDATE')
   OR has_table_privilege('ensemus_app', 'work.automation_events', 'DELETE')
   OR has_table_privilege('ensemus_app', 'work.automation_firings', 'DELETE') THEN
   RAISE EXCEPTION 'AUTOMATION_RULES_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
