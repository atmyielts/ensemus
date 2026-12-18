-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-061. Handing a piece of work from one assistant to the next. A plan says "when assistant A finishes,
-- offer the work to assistant B". The platform worker only writes an offer to the person who started A's
-- run; that person accepts it at the web tier, which starts B through the ordinary run start, as them,
-- with every check and approval that applies to any run. Nothing is started by the worker.
--   ensemus_app (web)    an owner or admin makes and removes plans; a person reads and decides only offers
--                        made to them.
--   ensemus_worker       the platform worker reads plans and finished runs, keeps each plan's place, and
--                        writes offers.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."assistant_handoffs" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"from_definition_id" uuid NOT NULL,
	"to_definition_id" uuid NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"runs_after" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assistant_handoffs_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "assistant_handoffs_check" CHECK ("work"."assistant_handoffs"."from_definition_id" <> "work"."assistant_handoffs"."to_definition_id")
);
--> statement-breakpoint
CREATE TABLE "work"."handoff_offers" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"handoff_id" uuid NOT NULL,
	"from_run_id" uuid NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"recipient_membership_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"started_run_id" uuid,
	"result_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	CONSTRAINT "handoff_offers_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "handoff_offers_status_check" CHECK ("work"."handoff_offers"."status" in ('pending','accepted','declined')
		and ("work"."handoff_offers"."status" = 'pending') = ("work"."handoff_offers"."decided_at" is null)
		and ("work"."handoff_offers"."status" = 'accepted') = ("work"."handoff_offers"."started_run_id" is not null)
		and ("work"."handoff_offers"."result_code" is null or "work"."handoff_offers"."result_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
ALTER TABLE "work"."assistant_handoffs" ADD CONSTRAINT "assistant_handoffs_from_fk" FOREIGN KEY ("organization_id","from_definition_id") REFERENCES "ai"."agent_definitions"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."assistant_handoffs" ADD CONSTRAINT "assistant_handoffs_to_fk" FOREIGN KEY ("organization_id","to_definition_id") REFERENCES "ai"."agent_definitions"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."assistant_handoffs" ADD CONSTRAINT "assistant_handoffs_creator_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."handoff_offers" ADD CONSTRAINT "handoff_offers_handoff_fk" FOREIGN KEY ("organization_id","handoff_id") REFERENCES "work"."assistant_handoffs"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."handoff_offers" ADD CONSTRAINT "handoff_offers_recipient_fk" FOREIGN KEY ("organization_id","recipient_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "assistant_handoffs_pair_idx" ON "work"."assistant_handoffs" USING btree ("organization_id","from_definition_id","to_definition_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "handoff_offers_run_idx" ON "work"."handoff_offers" USING btree ("organization_id","handoff_id","from_run_id");
--> statement-breakpoint
CREATE INDEX "handoff_offers_recipient_idx" ON "work"."handoff_offers" USING btree ("organization_id","recipient_membership_id","status");
--> statement-breakpoint
ALTER TABLE work.assistant_handoffs ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.assistant_handoffs FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.handoff_offers ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.handoff_offers FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON work.assistant_handoffs TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (runs_after) ON work.assistant_handoffs TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.assistant_handoffs TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY plan_read ON work.assistant_handoffs AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR app.is_active_web_person());
--> statement-breakpoint
CREATE POLICY plan_birth ON work.assistant_handoffs AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY plan_place ON work.assistant_handoffs AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker()) WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY plan_removal ON work.assistant_handoffs AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_active_web_admin());
--> statement-breakpoint
CREATE POLICY agent_none ON work.assistant_handoffs AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
GRANT SELECT, INSERT ON work.handoff_offers TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, started_run_id, result_code, decided_at) ON work.handoff_offers TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.handoff_offers TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY offer_read ON work.handoff_offers AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker()
    OR (app.is_active_web_person() AND recipient_membership_id = app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY offer_birth ON work.handoff_offers AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_platform_worker() AND status = 'pending' AND started_run_id IS NULL AND decided_at IS NULL);
--> statement-breakpoint
CREATE POLICY offer_decision ON work.handoff_offers AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_person() AND recipient_membership_id = app.current_membership_id() AND status = 'pending')
  WITH CHECK (app.is_active_web_person() AND recipient_membership_id = app.current_membership_id()
    AND status IN ('accepted','declined') AND decided_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.handoff_offers AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_handoff_offer() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.handoff_offers'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'HANDOFF_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - ARRAY['status','started_run_id','result_code','decided_at'])
      IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','started_run_id','result_code','decided_at'])
    OR OLD.status <> 'pending' THEN
    RAISE EXCEPTION 'HANDOFF_OFFER_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_handoff_offer() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER handoff_offers_00_guard BEFORE UPDATE ON work.handoff_offers
  FOR EACH ROW EXECUTE FUNCTION work.guard_handoff_offer();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.handoff_offers','work.assistant_handoffs']);
