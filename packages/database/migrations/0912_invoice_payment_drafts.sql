-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-069. Payme and Click payment links for a company's own invoices, drafted inside a piece of work.
--   payment_link_settings     the company's own Payme merchant ID and Click service and merchant IDs, which
--                             appear on any checkout page and are not secrets, and where to return after.
--   invoice_payment_drafts    one link per draft: the work, the provider, the amount in tiyin, the link
--                             as built when it was drafted. Nothing calls Payme or Click.
--   ensemus_app (web)    an owner or admin sets the IDs; a person who can read the work reads its drafts;
--                        a person who may change it (checked by the service) drafts and cancels.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."payment_link_settings" (
	"organization_id" uuid NOT NULL,
	"payme_merchant_id" text,
	"click_service_id" text,
	"click_merchant_id" text,
	"return_url" text NOT NULL,
	"updated_by_membership_id" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_link_settings_pk" PRIMARY KEY("organization_id"),
	CONSTRAINT "payment_link_settings_check" CHECK (("work"."payment_link_settings"."payme_merchant_id" is null or "work"."payment_link_settings"."payme_merchant_id" ~ '^[A-Za-z0-9]{1,64}$')
		and ("work"."payment_link_settings"."click_service_id" is null or "work"."payment_link_settings"."click_service_id" ~ '^[0-9]{1,20}$')
		and ("work"."payment_link_settings"."click_merchant_id" is null or "work"."payment_link_settings"."click_merchant_id" ~ '^[0-9]{1,20}$')
		and (("work"."payment_link_settings"."click_service_id" is null) = ("work"."payment_link_settings"."click_merchant_id" is null))
		and "work"."payment_link_settings"."return_url" ~ '^https://[^\s;]{1,500}$')
);
--> statement-breakpoint
CREATE TABLE "work"."invoice_payment_drafts" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"amount_tiyin" bigint NOT NULL,
	"description" text NOT NULL,
	"link" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "invoice_payment_drafts_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "invoice_payment_drafts_check" CHECK ("work"."invoice_payment_drafts"."provider" in ('payme','click')
		and "work"."invoice_payment_drafts"."amount_tiyin" between 100 and 100000000000000
		and char_length("work"."invoice_payment_drafts"."description") between 1 and 200
		and "work"."invoice_payment_drafts"."link" ~ '^https://(checkout\.paycom\.uz|test\.paycom\.uz|my\.click\.uz)/'
		and "work"."invoice_payment_drafts"."status" in ('draft','cancelled')
		and ("work"."invoice_payment_drafts"."status" = 'cancelled') = ("work"."invoice_payment_drafts"."cancelled_at" is not null))
);
--> statement-breakpoint
ALTER TABLE "work"."payment_link_settings" ADD CONSTRAINT "payment_link_settings_person_fk" FOREIGN KEY ("organization_id","updated_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."invoice_payment_drafts" ADD CONSTRAINT "invoice_payment_drafts_work_fk" FOREIGN KEY ("organization_id","work_unit_id") REFERENCES "work"."work_units"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."invoice_payment_drafts" ADD CONSTRAINT "invoice_payment_drafts_person_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "invoice_payment_drafts_work_idx" ON "work"."invoice_payment_drafts" USING btree ("organization_id","work_unit_id","created_at");
--> statement-breakpoint
ALTER TABLE work.payment_link_settings ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.payment_link_settings FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.invoice_payment_drafts ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.invoice_payment_drafts FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.payment_link_settings TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (payme_merchant_id, click_service_id, click_merchant_id, return_url, updated_by_membership_id, updated_at) ON work.payment_link_settings TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.payment_link_settings TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY settings_read ON work.payment_link_settings AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_person());
--> statement-breakpoint
CREATE POLICY admin_write ON work.payment_link_settings AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY admin_change ON work.payment_link_settings AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin())
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON work.payment_link_settings AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
GRANT SELECT, INSERT ON work.invoice_payment_drafts TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, cancelled_at) ON work.invoice_payment_drafts TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.invoice_payment_drafts TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY draft_read ON work.invoice_payment_drafts AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_person() AND knowledge.can_read_work(work_unit_id, app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY draft_birth ON work.invoice_payment_drafts AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND created_by_membership_id = app.current_membership_id()
    AND status = 'draft' AND cancelled_at IS NULL
    AND knowledge.can_read_work(work_unit_id, app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY draft_cancel ON work.invoice_payment_drafts AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_person() AND status = 'draft'
    AND knowledge.can_read_work(work_unit_id, app.current_membership_id()))
  WITH CHECK (status = 'cancelled' AND cancelled_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.invoice_payment_drafts AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_invoice_payment_draft() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.invoice_payment_drafts'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'PAYMENT_DRAFT_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - ARRAY['status','cancelled_at']) IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','cancelled_at'])
    OR OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'PAYMENT_DRAFT_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_invoice_payment_draft() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER invoice_payment_drafts_00_guard BEFORE UPDATE ON work.invoice_payment_drafts
  FOR EACH ROW EXECUTE FUNCTION work.guard_invoice_payment_draft();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.invoice_payment_drafts','work.payment_link_settings']);
