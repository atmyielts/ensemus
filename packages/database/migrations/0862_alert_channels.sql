-- FLAGGED FOR HUMAN SECURITY REVIEW
-- PROPOSED SECURITY SQL (ADR-044, extends ADR-027). Not yet reviewed by a person.
-- Alerts on Telegram and on a phone. A channel belongs to one person, who alone adds, renames or removes it.
--
-- Who does what:
--   a person        adds their own: Telegram as pending with a code, a phone as its push subscription.
--                   Renames it, narrows its topics, or removes it.
--   ensemus_mailer  the alert sender (its own process, ADR-044 D5). Reads channels across tenants, makes a
--                   pending Telegram channel active when its code arrives, revokes one the far end refused,
--                   and keeps its own delivery log.
--   ensemus_agent   nothing at all.
CREATE TABLE "platform"."alert_channels" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"membership_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"label" text NOT NULL,
	"topics" text[] DEFAULT '{approvals,answers}'::text[] NOT NULL,
	"link_code_sha256" text,
	"link_expires_at" timestamp with time zone,
	"telegram_chat_id" text,
	"push_endpoint" text,
	"push_p256dh" text,
	"push_auth" text,
	"revoke_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"activated_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "alert_channels_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "alert_channels_kind_check" CHECK ("platform"."alert_channels"."kind" in ('telegram','web_push')),
	CONSTRAINT "alert_channels_status_check" CHECK ("platform"."alert_channels"."status" in ('pending','active','revoked')),
	CONSTRAINT "alert_channels_label_check" CHECK (char_length("platform"."alert_channels"."label") between 1 and 60),
	CONSTRAINT "alert_channels_topics_check" CHECK (cardinality("platform"."alert_channels"."topics") between 1 and 5
		and "platform"."alert_channels"."topics" <@ array['approvals','answers','billing','support','activity']::text[]),
	CONSTRAINT "alert_channels_telegram_check" CHECK ("platform"."alert_channels"."kind" <> 'telegram' or (
		"platform"."alert_channels"."push_endpoint" is null and "platform"."alert_channels"."push_p256dh" is null and "platform"."alert_channels"."push_auth" is null
		and ("platform"."alert_channels"."status" <> 'pending' or ("platform"."alert_channels"."link_code_sha256" ~ '^[0-9a-f]{64}$' and "platform"."alert_channels"."link_expires_at" is not null and "platform"."alert_channels"."telegram_chat_id" is null))
		and ("platform"."alert_channels"."status" <> 'active' or ("platform"."alert_channels"."telegram_chat_id" ~ '^[0-9]{1,20}$' and "platform"."alert_channels"."link_code_sha256" is null)))),
	CONSTRAINT "alert_channels_push_check" CHECK ("platform"."alert_channels"."kind" <> 'web_push' or (
		"platform"."alert_channels"."status" <> 'pending' and "platform"."alert_channels"."link_code_sha256" is null and "platform"."alert_channels"."telegram_chat_id" is null
		and "platform"."alert_channels"."push_endpoint" ~ '^https://[A-Za-z0-9.-]+(:443)?/' and char_length("platform"."alert_channels"."push_endpoint") <= 1024
		and "platform"."alert_channels"."push_p256dh" ~ '^[A-Za-z0-9_-]{86,88}$' and "platform"."alert_channels"."push_auth" ~ '^[A-Za-z0-9_-]{22,24}$')),
	CONSTRAINT "alert_channels_revoke_check" CHECK (("platform"."alert_channels"."status" = 'revoked') = ("platform"."alert_channels"."revoked_at" is not null)
		and ("platform"."alert_channels"."revoke_code" is null or ("platform"."alert_channels"."status" = 'revoked' and "platform"."alert_channels"."revoke_code" ~ '^[A-Z_]{1,64}$')))
);
--> statement-breakpoint
CREATE TABLE "platform"."alert_deliveries" (
	"organization_id" uuid NOT NULL,
	"channel_id" uuid NOT NULL,
	"notification_id" uuid NOT NULL,
	"status" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone,
	"last_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "alert_deliveries_pk" PRIMARY KEY("organization_id","channel_id","notification_id"),
	CONSTRAINT "alert_deliveries_status_check" CHECK ("platform"."alert_deliveries"."status" in ('sending','retry','sent','skipped','failed')),
	CONSTRAINT "alert_deliveries_attempts_check" CHECK ("platform"."alert_deliveries"."attempts" between 0 and 10),
	CONSTRAINT "alert_deliveries_code_check" CHECK ("platform"."alert_deliveries"."last_code" is null or "platform"."alert_deliveries"."last_code" ~ '^[A-Z_]{1,64}$'),
	CONSTRAINT "alert_deliveries_retry_check" CHECK (("platform"."alert_deliveries"."status" = 'retry') = ("platform"."alert_deliveries"."next_attempt_at" is not null))
);
--> statement-breakpoint
-- The bot's place in its own update stream. One row, and only the sender reads or moves it.
CREATE TABLE "platform"."alert_telegram_cursor" (
	"singleton" boolean DEFAULT true NOT NULL,
	"next_update_id" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "alert_telegram_cursor_pk" PRIMARY KEY("singleton"),
	CONSTRAINT "alert_telegram_cursor_singleton_check" CHECK ("platform"."alert_telegram_cursor"."singleton"),
	CONSTRAINT "alert_telegram_cursor_update_check" CHECK ("platform"."alert_telegram_cursor"."next_update_id" >= 0)
);
--> statement-breakpoint
INSERT INTO platform.alert_telegram_cursor (singleton) VALUES (true);
--> statement-breakpoint
ALTER TABLE "platform"."alert_channels" ADD CONSTRAINT "alert_channels_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."alert_channels" ADD CONSTRAINT "alert_channels_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."alert_deliveries" ADD CONSTRAINT "alert_deliveries_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."alert_deliveries" ADD CONSTRAINT "alert_deliveries_channel_fk" FOREIGN KEY ("organization_id","channel_id") REFERENCES "platform"."alert_channels"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- No key to the notification, so erasure keeps its order: the guard below checks it at birth instead.
CREATE INDEX "alert_channels_person_idx" ON "platform"."alert_channels" USING btree ("organization_id","membership_id","created_at","id");
--> statement-breakpoint
CREATE INDEX "alert_channels_active_idx" ON "platform"."alert_channels" USING btree ("status","organization_id","membership_id") WHERE "platform"."alert_channels"."status" = 'active';
--> statement-breakpoint
CREATE UNIQUE INDEX "alert_channels_link_code_idx" ON "platform"."alert_channels" USING btree ("link_code_sha256") WHERE "platform"."alert_channels"."link_code_sha256" is not null;
--> statement-breakpoint
CREATE INDEX "alert_deliveries_retry_idx" ON "platform"."alert_deliveries" USING btree ("next_attempt_at") WHERE "platform"."alert_deliveries"."status" = 'retry';
--> statement-breakpoint
CREATE INDEX "alert_deliveries_recent_idx" ON "platform"."alert_deliveries" USING btree ("organization_id","channel_id","created_at");
--> statement-breakpoint

ALTER TABLE platform.alert_channels ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.alert_channels FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.alert_deliveries ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.alert_deliveries FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.alert_telegram_cursor ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.alert_telegram_cursor FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- === A person, for themself, at the web tier.
GRANT SELECT, INSERT ON platform.alert_channels TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, label, topics, revoked_at, updated_at) ON platform.alert_channels TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON platform.alert_channels TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY own_channel ON platform.alert_channels AS RESTRICTIVE TO ensemus_app
  USING (app.is_web_login() AND app.current_actor_type() = 'user' AND membership_id = app.current_membership_id())
  WITH CHECK (app.is_web_login() AND app.current_actor_type() = 'user' AND membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY channel_birth ON platform.alert_channels AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (revoked_at IS NULL AND revoke_code IS NULL AND (
    (kind = 'telegram' AND status = 'pending' AND activated_at IS NULL
      AND link_expires_at <= now() + interval '15 minutes')
    -- A phone is live from the moment it is added, and is never alerted about anything older.
    OR (kind = 'web_push' AND status = 'active' AND activated_at >= now()
      AND substring(push_endpoint from '^https://([A-Za-z0-9.-]+)') ~ '^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$')));
--> statement-breakpoint
CREATE POLICY agent_none ON platform.alert_channels AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_none ON platform.alert_deliveries AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === The alert sender.
GRANT SELECT ON platform.alert_channels TO ensemus_mailer;
--> statement-breakpoint
GRANT UPDATE (status, telegram_chat_id, link_code_sha256, activated_at, revoked_at, revoke_code, updated_at)
  ON platform.alert_channels TO ensemus_mailer;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON platform.alert_deliveries TO ensemus_mailer;
--> statement-breakpoint
GRANT UPDATE (status, attempts, next_attempt_at, last_code, updated_at) ON platform.alert_deliveries TO ensemus_mailer;
--> statement-breakpoint
GRANT SELECT, UPDATE (next_update_id, updated_at) ON platform.alert_telegram_cursor TO ensemus_mailer;
--> statement-breakpoint
-- What a notification is, and when it came: never what it is about.
GRANT SELECT (kind, created_at) ON platform.notifications TO ensemus_mailer;
--> statement-breakpoint
CREATE POLICY alert_sender ON platform.alert_channels TO ensemus_mailer USING (true) WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY alert_sender_read ON platform.alert_deliveries FOR SELECT TO ensemus_mailer USING (true);
--> statement-breakpoint
CREATE POLICY alert_sender_progress ON platform.alert_deliveries FOR UPDATE TO ensemus_mailer
  USING (true) WITH CHECK (true);
--> statement-breakpoint
-- Tenant rows are born only with their tenant bound (0533).
CREATE POLICY alert_sender_birth ON platform.alert_deliveries FOR INSERT TO ensemus_mailer
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY alert_sender ON platform.alert_telegram_cursor TO ensemus_mailer USING (true) WITH CHECK (true);
--> statement-breakpoint
-- Settled deliveries are kept thirty days, then go.
CREATE POLICY alert_prune ON platform.alert_deliveries FOR DELETE TO ensemus_mailer
  USING (status IN ('sent','skipped','failed') AND updated_at < now() - interval '30 days');
--> statement-breakpoint
CREATE POLICY auth_restore_mailer ON platform.alert_channels AS RESTRICTIVE TO ensemus_mailer
  USING (app.current_auth_restore_generation() IS NOT NULL)
  WITH CHECK (app.current_auth_restore_generation() IS NOT NULL);
--> statement-breakpoint
CREATE POLICY auth_restore_mailer ON platform.alert_deliveries AS RESTRICTIVE TO ensemus_mailer
  USING (app.current_auth_restore_generation() IS NOT NULL)
  WITH CHECK (app.current_auth_restore_generation() IS NOT NULL);
--> statement-breakpoint

-- What each party may change. Who it belongs to, where it goes and what it is never change after birth.
CREATE FUNCTION platform.guard_alert_channel_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  moving constant text[] := ARRAY['status','label','topics','link_code_sha256','telegram_chat_id',
    'activated_at','revoked_at','revoke_code','updated_at'];
BEGIN
  IF TG_RELID <> 'platform.alert_channels'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'ALERT_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF to_jsonb(NEW) - moving IS DISTINCT FROM to_jsonb(OLD) - moving THEN
    RAISE EXCEPTION 'ALERT_CHANNEL_FIXED' USING ERRCODE = '42501'; END IF;
  IF OLD.status = 'revoked' THEN
    RAISE EXCEPTION 'ALERT_CHANNEL_REVOKED' USING ERRCODE = '42501'; END IF;
  IF session_user = 'ensemus_mailer' THEN
    IF NEW.label IS DISTINCT FROM OLD.label OR NEW.topics IS DISTINCT FROM OLD.topics THEN
      RAISE EXCEPTION 'ALERT_SENDER_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
    IF NEW.status = 'active' AND OLD.status = 'pending' THEN
      -- The code arrived in time, from one private chat, and is spent.
      IF OLD.kind <> 'telegram' OR OLD.link_expires_at < now() OR NEW.telegram_chat_id IS NULL
        OR NEW.link_code_sha256 IS NOT NULL OR NEW.activated_at IS NULL OR NEW.revoke_code IS NOT NULL THEN
        RAISE EXCEPTION 'ALERT_ACTIVATION_INVALID' USING ERRCODE = '42501'; END IF;
    ELSIF NEW.status = 'revoked' THEN
      IF NEW.revoke_code IS NULL OR NEW.telegram_chat_id IS DISTINCT FROM OLD.telegram_chat_id THEN
        RAISE EXCEPTION 'ALERT_SENDER_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
    ELSE
      RAISE EXCEPTION 'ALERT_SENDER_MOVE_INVALID' USING ERRCODE = '42501';
    END IF;
  ELSE
    -- The person renames it, narrows it, or removes it. Nothing about where it goes.
    IF NEW.telegram_chat_id IS DISTINCT FROM OLD.telegram_chat_id
      OR NEW.link_code_sha256 IS DISTINCT FROM OLD.link_code_sha256
      OR NEW.activated_at IS DISTINCT FROM OLD.activated_at OR NEW.revoke_code IS NOT NULL
      OR (NEW.status <> OLD.status AND NEW.status <> 'revoked') THEN
      RAISE EXCEPTION 'ALERT_PERSON_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION platform.guard_alert_channel_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER alert_channels_00_guard_change BEFORE UPDATE ON platform.alert_channels
  FOR EACH ROW EXECUTE FUNCTION platform.guard_alert_channel_change();
--> statement-breakpoint

-- A delivery names a live channel of the notification's own recipient, and moves only forward.
CREATE FUNCTION platform.guard_alert_delivery() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'platform.alert_deliveries'::regclass OR TG_OP NOT IN ('INSERT','UPDATE') THEN
    RAISE EXCEPTION 'ALERT_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_OP = 'INSERT' THEN
    -- Born being sent, or born skipped with its reason, so it is not looked at again.
    IF NOT ((NEW.status = 'sending' AND NEW.attempts = 1 AND NEW.last_code IS NULL)
        OR (NEW.status = 'skipped' AND NEW.attempts = 0 AND NEW.last_code IS NOT NULL))
      OR NEW.next_attempt_at IS NOT NULL OR NOT EXISTS (
      SELECT 1 FROM platform.alert_channels c JOIN platform.notifications n
        ON n.organization_id = c.organization_id AND n.recipient_membership_id = c.membership_id
      WHERE c.organization_id = NEW.organization_id AND c.id = NEW.channel_id AND c.status = 'active'
        AND n.id = NEW.notification_id AND n.created_at >= c.activated_at) THEN
      RAISE EXCEPTION 'ALERT_DELIVERY_INVALID' USING ERRCODE = '42501'; END IF;
    RETURN NEW;
  END IF;
  IF (to_jsonb(NEW) - ARRAY['status','attempts','next_attempt_at','last_code','updated_at'])
     IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','attempts','next_attempt_at','last_code','updated_at'])
    OR OLD.status IN ('sent','skipped','failed') OR NEW.attempts < OLD.attempts THEN
    RAISE EXCEPTION 'ALERT_DELIVERY_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION platform.guard_alert_delivery() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER alert_deliveries_00_guard BEFORE INSERT OR UPDATE ON platform.alert_deliveries
  FOR EACH ROW EXECUTE FUNCTION platform.guard_alert_delivery();
--> statement-breakpoint

-- === Tenant content. Every other platform table is retained through erasure (0501). These two hold a
-- person's chat and device, and name their membership, so the eraser must reach them, and reach them before
-- the membership goes. They become erasable the way 0516 widened the same rule, and nothing else changes.
DO $$ DECLARE definition text;header text:='CREATE OR REPLACE FUNCTION lifecycle.retained_table(';BEGIN
 definition:=pg_get_functiondef('lifecycle.retained_table(text,text)'::regprocedure);
 IF strpos(definition,header)<>1 OR strpos(definition,'alert_')<>0 THEN
   RAISE EXCEPTION 'ALERT_RETAINED_DEFINITION_CHANGED' USING ERRCODE='EN850';END IF;
 EXECUTE replace(definition,header,'CREATE OR REPLACE FUNCTION lifecycle.retained_table_before_alerts(');
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION lifecycle.retained_table_before_alerts(text,text) FROM PUBLIC;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION lifecycle.retained_table(p_schema text,p_table text) RETURNS boolean LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT CASE WHEN p_schema='platform' AND p_table IN('alert_channels','alert_deliveries') THEN false
  ELSE lifecycle.retained_table_before_alerts(p_schema,p_table) END
$$;
--> statement-breakpoint

-- The eraser, the counts-only erasure projection and restore admission, as 0860 did.
DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''platform.inbox_events'',';
  added text;
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'ALERT_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON platform.alert_channels, platform.alert_deliveries TO ensemus_eraser;
  CREATE POLICY eraser_delete ON platform.alert_channels TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));
  CREATE POLICY eraser_delete ON platform.alert_deliveries TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''platform.alert_') <> 0 THEN
    RAISE EXCEPTION 'ALERT_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor,
    count_anchor || '''platform.alert_deliveries'',''platform.alert_channels'',');
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  FOREACH added IN ARRAY ARRAY['platform.alert_channels','platform.alert_deliveries'] LOOP
    IF lifecycle.retained_table('platform', split_part(added, '.', 2))
      OR NOT has_table_privilege('ensemus_eraser', added, 'DELETE')
      OR has_table_privilege('public', added, 'SELECT,INSERT,UPDATE,DELETE')
      OR has_table_privilege('ensemus_app', added, 'DELETE')
      OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = added::regclass
        AND relrowsecurity AND relforcerowsecurity)
      OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = added::regclass
        AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
      RAISE EXCEPTION 'ALERT_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
  END LOOP;
  IF has_column_privilege('ensemus_eraser', 'platform.alert_channels', 'telegram_chat_id', 'SELECT')
    OR has_column_privilege('ensemus_app', 'platform.alert_channels', 'telegram_chat_id', 'UPDATE')
    OR has_column_privilege('ensemus_app', 'platform.alert_channels', 'push_endpoint', 'UPDATE')
    OR has_column_privilege('ensemus_app', 'platform.alert_channels', 'membership_id', 'UPDATE')
    OR has_table_privilege('ensemus_app', 'platform.alert_deliveries', 'SELECT,INSERT,UPDATE')
    OR has_column_privilege('ensemus_mailer', 'platform.notifications', 'target_ref', 'SELECT') THEN
    RAISE EXCEPTION 'ALERT_AUTHORITY_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
