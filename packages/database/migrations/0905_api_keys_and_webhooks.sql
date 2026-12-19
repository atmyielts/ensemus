-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-057. API keys that read work as their person, and webhooks that tell another system what changed.
--   ensemus_app (web)    an owner or admin, themself, makes and revokes keys and subscriptions and reads
--                        them, but never a key's secret (only its SHA-256 is kept) and never a webhook's
--                        signing secret after it is shown once.
--   (no session)         a request carrying a key binds its ID and secret's SHA-256; a policy lets that
--                        transaction find its one live key and nothing else (api_key_lookup).
--   ensemus_worker       the platform worker reads subscriptions with their signing secrets, keeps each
--                        one's place in the company's events, writes and settles deliveries, and pauses a
--                        subscription that keeps failing.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."api_keys" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"membership_id" uuid NOT NULL,
	"scopes" text[] DEFAULT '{work.read}'::text[] NOT NULL,
	"secret_sha256" text NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "api_keys_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "api_keys_check" CHECK (char_length("work"."api_keys"."name") between 1 and 80
		and "work"."api_keys"."secret_sha256" ~ '^[0-9a-f]{64}$'
		and cardinality("work"."api_keys"."scopes") between 1 and 5
		and "work"."api_keys"."scopes" <@ array['work.read']::text[])
);
--> statement-breakpoint
CREATE TABLE "work"."webhook_subscriptions" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"event_types" text[] NOT NULL,
	"signing_secret" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"stop_code" text,
	"events_after" timestamp with time zone DEFAULT now() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "webhook_subscriptions_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "webhook_subscriptions_check" CHECK (char_length("work"."webhook_subscriptions"."name") between 1 and 80
		and char_length("work"."webhook_subscriptions"."url") <= 500
		and "work"."webhook_subscriptions"."url" ~ '^https://[a-z0-9.-]+\.[a-z]{2,63}(:443)?(/[^\s]*)?$'
		and cardinality("work"."webhook_subscriptions"."event_types") between 1 and 4
		and "work"."webhook_subscriptions"."event_types" <@ array['work.created','work.transitioned','work.owner_changed','approval.resolved']::text[]
		and "work"."webhook_subscriptions"."signing_secret" ~ '^[A-Za-z0-9_-]{43}$'),
	CONSTRAINT "webhook_subscriptions_status_check" CHECK ("work"."webhook_subscriptions"."status" in ('active','paused')
		and ("work"."webhook_subscriptions"."stop_code" is null or "work"."webhook_subscriptions"."stop_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
CREATE TABLE "work"."outgoing_webhook_deliveries" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"subscription_id" uuid NOT NULL,
	"event_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"body" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_status" integer,
	"last_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "outgoing_webhook_deliveries_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "outgoing_webhook_deliveries_check" CHECK (char_length("work"."outgoing_webhook_deliveries"."body") <= 4096
		and "work"."outgoing_webhook_deliveries"."status" in ('pending','sent','failed')
		and ("work"."outgoing_webhook_deliveries"."status" = 'pending') = ("work"."outgoing_webhook_deliveries"."settled_at" is null)
		and "work"."outgoing_webhook_deliveries"."attempts" between 0 and 5
		and ("work"."outgoing_webhook_deliveries"."last_code" is null or "work"."outgoing_webhook_deliveries"."last_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
ALTER TABLE "work"."api_keys" ADD CONSTRAINT "api_keys_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."api_keys" ADD CONSTRAINT "api_keys_creator_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" ADD CONSTRAINT "webhook_subscriptions_creator_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."outgoing_webhook_deliveries" ADD CONSTRAINT "outgoing_webhook_deliveries_subscription_fk" FOREIGN KEY ("organization_id","subscription_id") REFERENCES "work"."webhook_subscriptions"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "outgoing_webhook_deliveries_event_idx" ON "work"."outgoing_webhook_deliveries" USING btree ("organization_id","subscription_id","event_id");
--> statement-breakpoint
CREATE INDEX "outgoing_webhook_deliveries_due_idx" ON "work"."outgoing_webhook_deliveries" USING btree ("organization_id","status","next_attempt_at");
--> statement-breakpoint
ALTER TABLE work.api_keys ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.api_keys FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.webhook_subscriptions ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.webhook_subscriptions FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.outgoing_webhook_deliveries ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.outgoing_webhook_deliveries FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- === API keys
CREATE FUNCTION work.api_key_matches(p_id uuid, p_sha text) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(app.is_web_login()
    AND p_id::text = nullif(current_setting('app.api_key_id', true), '')
    AND p_sha = nullif(current_setting('app.api_key_sha256', true), ''), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.api_key_matches(uuid, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.api_key_matches(uuid, text) TO ensemus_app;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.api_keys TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (revoked_at) ON work.api_keys TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.api_keys TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY api_key_lookup ON work.api_keys FOR SELECT TO ensemus_app
  USING (revoked_at IS NULL AND (expires_at IS NULL OR expires_at > now())
    AND work.api_key_matches(id, secret_sha256));
--> statement-breakpoint
CREATE POLICY key_read ON work.api_keys AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_admin() OR (revoked_at IS NULL AND work.api_key_matches(id, secret_sha256)));
--> statement-breakpoint
CREATE POLICY key_birth ON work.api_keys AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id()
    AND revoked_at IS NULL);
--> statement-breakpoint
CREATE POLICY key_revoke ON work.api_keys AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin() AND revoked_at IS NULL)
  WITH CHECK (app.is_active_web_admin() AND revoked_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.api_keys AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === Subscriptions. The signing secret is never read back at the web tier.
GRANT SELECT (organization_id, id, name, url, event_types, status, stop_code, events_after, version,
  created_by_membership_id, created_at) ON work.webhook_subscriptions TO ensemus_app;
--> statement-breakpoint
GRANT INSERT, DELETE ON work.webhook_subscriptions TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, stop_code, events_after, version) ON work.webhook_subscriptions TO ensemus_app;
--> statement-breakpoint
GRANT SELECT (signing_secret) ON work.webhook_subscriptions TO ensemus_worker;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.webhook_subscriptions TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY subscription_read ON work.webhook_subscriptions AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY subscription_birth ON work.webhook_subscriptions AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id()
    AND status = 'active' AND stop_code IS NULL AND version = 1);
--> statement-breakpoint
CREATE POLICY subscription_change ON work.webhook_subscriptions AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker())
  WITH CHECK (app.is_active_web_admin() OR app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY subscription_removal ON work.webhook_subscriptions AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_active_web_admin());
--> statement-breakpoint
CREATE POLICY agent_none ON work.webhook_subscriptions AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === Deliveries. Written and settled by the worker; an admin reads them.
GRANT SELECT, INSERT ON work.outgoing_webhook_deliveries TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, attempts, next_attempt_at, last_status, last_code, settled_at) ON work.outgoing_webhook_deliveries TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.outgoing_webhook_deliveries TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY delivery_read ON work.outgoing_webhook_deliveries AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY delivery_write ON work.outgoing_webhook_deliveries AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_platform_worker() AND status = 'pending' AND attempts = 0);
--> statement-breakpoint
CREATE POLICY delivery_progress ON work.outgoing_webhook_deliveries AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND status = 'pending') WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY agent_none ON work.outgoing_webhook_deliveries AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint

CREATE FUNCTION work.guard_outgoing_webhooks() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP <> 'UPDATE' THEN RAISE EXCEPTION 'OUTGOING_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_RELID = 'work.api_keys'::regclass THEN
    IF (to_jsonb(NEW) - 'revoked_at') IS DISTINCT FROM (to_jsonb(OLD) - 'revoked_at') THEN
      RAISE EXCEPTION 'API_KEY_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.webhook_subscriptions'::regclass THEN
    IF (to_jsonb(NEW) - ARRAY['status','stop_code','events_after','version'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','stop_code','events_after','version'])
      OR NEW.events_after < OLD.events_after OR NEW.version < OLD.version THEN
      RAISE EXCEPTION 'WEBHOOK_SUBSCRIPTION_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.outgoing_webhook_deliveries'::regclass THEN
    IF (to_jsonb(NEW) - ARRAY['status','attempts','next_attempt_at','last_status','last_code','settled_at'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','attempts','next_attempt_at','last_status','last_code','settled_at'])
      OR NEW.attempts < OLD.attempts THEN
      RAISE EXCEPTION 'WEBHOOK_DELIVERY_FIXED' USING ERRCODE = '42501'; END IF;
  ELSE
    RAISE EXCEPTION 'OUTGOING_GUARD_TARGET_INVALID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_outgoing_webhooks() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER api_keys_00_guard BEFORE UPDATE ON work.api_keys
  FOR EACH ROW EXECUTE FUNCTION work.guard_outgoing_webhooks();
--> statement-breakpoint
CREATE TRIGGER webhook_subscriptions_00_guard BEFORE UPDATE ON work.webhook_subscriptions
  FOR EACH ROW EXECUTE FUNCTION work.guard_outgoing_webhooks();
--> statement-breakpoint
CREATE TRIGGER outgoing_webhook_deliveries_00_guard BEFORE UPDATE ON work.outgoing_webhook_deliveries
  FOR EACH ROW EXECUTE FUNCTION work.guard_outgoing_webhooks();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.outgoing_webhook_deliveries','work.webhook_subscriptions','work.api_keys']);
--> statement-breakpoint
DO $$ BEGIN
 IF has_column_privilege('ensemus_app', 'work.webhook_subscriptions', 'signing_secret', 'SELECT') THEN
   RAISE EXCEPTION 'WEBHOOK_SECRET_READABLE' USING ERRCODE = '42501'; END IF;
 IF has_column_privilege('ensemus_app', 'work.api_keys', 'secret_sha256', 'UPDATE') THEN
   RAISE EXCEPTION 'API_KEY_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
