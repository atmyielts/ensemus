-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-052. Working from Telegram: a person sends commands to the company's bot from a chat they already
-- linked for alerts (0862), and the platform worker carries each one out as that person.
--   ensemus_app (web)    a company admin turns it on for the company; a person turns it on for their own
--                        linked chat, and off again.
--   ensemus_mailer       the alert sender (ADR-044 D5) reads which chat belongs to which company, queues
--                        what a chat sent, and sends the worker's replies. It reads no work at all.
--   ensemus_worker       the platform worker reads the queue, acts as the person (delegated), mints short
--                        reference codes and queues replies. Nothing else may touch the queue or the codes.
--   ensemus_agent        nothing at all.
-- Also: lifecycle.adopt_erasable_tables, a migrator-only helper later migrations (0901 on) reuse to make a
-- new tenant table reachable by the eraser, the counts-only erasure projection and restore admission, with
-- the same postconditions 0864 checked by hand.

CREATE FUNCTION lifecycle.adopt_erasable_tables(p_tables text[]) RETURNS void
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
  listed text := '';
  t text;
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'ADOPT_ERASABLE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;
  IF p_tables IS NULL OR cardinality(p_tables) = 0 THEN
    RAISE EXCEPTION 'ADOPT_ERASABLE_EMPTY' USING ERRCODE = 'EN850'; END IF;
  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1 THEN
    RAISE EXCEPTION 'ADOPT_ERASABLE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  FOREACH t IN ARRAY p_tables LOOP
    IF t !~ '^[a-z_]+\.[a-z_]+$' OR strpos(definition, quote_literal(t)) <> 0 THEN
      RAISE EXCEPTION 'ADOPT_ERASABLE_TABLE_INVALID' USING ERRCODE = 'EN850'; END IF;
    EXECUTE format('GRANT SELECT (organization_id), DELETE ON %s TO ensemus_eraser', t::regclass);
    EXECUTE format('CREATE POLICY eraser_delete ON %s TO ensemus_eraser USING '
      '(organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id))', t::regclass);
    listed := listed || quote_literal(t) || ',';
  END LOOP;
  EXECUTE replace(definition, count_anchor, listed || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();
  FOREACH t IN ARRAY p_tables LOOP
    IF lifecycle.retained_table(split_part(t, '.', 1), split_part(t, '.', 2))
      OR NOT has_table_privilege('ensemus_eraser', t, 'DELETE')
      OR has_table_privilege('public', t, 'SELECT,INSERT,UPDATE,DELETE')
      OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = t::regclass AND relrowsecurity AND relforcerowsecurity)
      OR NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = t::regclass AND polname = 'agent_none')
      OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = t::regclass
        AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
      RAISE EXCEPTION 'ADOPT_ERASABLE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
  END LOOP;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION lifecycle.adopt_erasable_tables(text[]) FROM PUBLIC;
--> statement-breakpoint

CREATE TABLE "platform"."telegram_settings" (
	"organization_id" uuid NOT NULL,
	"work_in_telegram" boolean DEFAULT false NOT NULL,
	"updated_by_membership_id" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "telegram_settings_pk" PRIMARY KEY("organization_id")
);
--> statement-breakpoint
CREATE TABLE "platform"."telegram_command_chats" (
	"organization_id" uuid NOT NULL,
	"channel_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"telegram_chat_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "telegram_command_chats_pk" PRIMARY KEY("organization_id","channel_id"),
	CONSTRAINT "telegram_command_chats_chat_check" CHECK ("platform"."telegram_command_chats"."telegram_chat_id" ~ '^[0-9]{1,20}$')
);
--> statement-breakpoint
CREATE TABLE "platform"."telegram_commands" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"channel_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"ref_code" text,
	"body" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"result_code" text,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "telegram_commands_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "telegram_commands_kind_check" CHECK ("platform"."telegram_commands"."kind" in ('new','list','reply','approve','reject','help')),
	CONSTRAINT "telegram_commands_ref_check" CHECK ("platform"."telegram_commands"."ref_code" is null or "platform"."telegram_commands"."ref_code" ~ '^[A-HJ-NP-Z2-9]{5}$'),
	CONSTRAINT "telegram_commands_body_check" CHECK ("platform"."telegram_commands"."body" is null or char_length("platform"."telegram_commands"."body") <= 2000),
	CONSTRAINT "telegram_commands_status_check" CHECK ("platform"."telegram_commands"."status" in ('pending','done','refused')
		and ("platform"."telegram_commands"."status" = 'pending') = ("platform"."telegram_commands"."settled_at" is null)
		and ("platform"."telegram_commands"."result_code" is null or "platform"."telegram_commands"."result_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
CREATE TABLE "platform"."telegram_refs" (
	"organization_id" uuid NOT NULL,
	"channel_id" uuid NOT NULL,
	"code" text NOT NULL,
	"target_kind" text NOT NULL,
	"target_id" uuid NOT NULL,
	"shown_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "telegram_refs_pk" PRIMARY KEY("organization_id","channel_id","code"),
	CONSTRAINT "telegram_refs_code_check" CHECK ("platform"."telegram_refs"."code" ~ '^[A-HJ-NP-Z2-9]{5}$'),
	CONSTRAINT "telegram_refs_kind_check" CHECK (("platform"."telegram_refs"."target_kind" = 'work' and "platform"."telegram_refs"."shown_hash" is null)
		or ("platform"."telegram_refs"."target_kind" = 'approval' and "platform"."telegram_refs"."shown_hash" is not null)),
	CONSTRAINT "telegram_refs_expiry_check" CHECK ("platform"."telegram_refs"."expires_at" <= "platform"."telegram_refs"."created_at" + interval '1 day')
);
--> statement-breakpoint
CREATE TABLE "platform"."telegram_outbox" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"channel_id" uuid NOT NULL,
	"body" text NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone,
	CONSTRAINT "telegram_outbox_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "telegram_outbox_body_check" CHECK (char_length("platform"."telegram_outbox"."body") between 1 and 4000),
	CONSTRAINT "telegram_outbox_status_check" CHECK ("platform"."telegram_outbox"."status" in ('queued','sent','failed')
		and ("platform"."telegram_outbox"."status" = 'queued') = ("platform"."telegram_outbox"."settled_at" is null)
		and "platform"."telegram_outbox"."attempts" between 0 and 3)
);
--> statement-breakpoint
ALTER TABLE "platform"."telegram_settings" ADD CONSTRAINT "telegram_settings_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_settings" ADD CONSTRAINT "telegram_settings_person_fk" FOREIGN KEY ("organization_id","updated_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_command_chats" ADD CONSTRAINT "telegram_command_chats_channel_fk" FOREIGN KEY ("organization_id","channel_id") REFERENCES "platform"."alert_channels"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_command_chats" ADD CONSTRAINT "telegram_command_chats_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_commands" ADD CONSTRAINT "telegram_commands_channel_fk" FOREIGN KEY ("organization_id","channel_id") REFERENCES "platform"."alert_channels"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_commands" ADD CONSTRAINT "telegram_commands_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_refs" ADD CONSTRAINT "telegram_refs_channel_fk" FOREIGN KEY ("organization_id","channel_id") REFERENCES "platform"."alert_channels"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."telegram_outbox" ADD CONSTRAINT "telegram_outbox_channel_fk" FOREIGN KEY ("organization_id","channel_id") REFERENCES "platform"."alert_channels"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- One company per chat for commands, so a command is never carried out in the wrong company.
CREATE UNIQUE INDEX "telegram_command_chats_chat_idx" ON "platform"."telegram_command_chats" USING btree ("telegram_chat_id");
--> statement-breakpoint
CREATE INDEX "telegram_commands_pending_idx" ON "platform"."telegram_commands" USING btree ("organization_id","status","received_at");
--> statement-breakpoint
CREATE INDEX "telegram_commands_channel_idx" ON "platform"."telegram_commands" USING btree ("channel_id","received_at");
--> statement-breakpoint
CREATE INDEX "telegram_outbox_queued_idx" ON "platform"."telegram_outbox" USING btree ("status","created_at");
--> statement-breakpoint

ALTER TABLE platform.telegram_settings ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_settings FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_command_chats ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_command_chats FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_commands ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_commands FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_refs ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_refs FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_outbox ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE platform.telegram_outbox FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- === Who is who. A helper the policies share: the platform worker's own login, on its own.
CREATE FUNCTION app.is_platform_worker() RETURNS boolean
LANGUAGE sql STABLE PARALLEL SAFE SET search_path=pg_catalog AS $$
  SELECT session_user = 'ensemus_worker' AND current_user = 'ensemus_worker'
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.is_platform_worker() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.is_platform_worker() TO ensemus_app;
--> statement-breakpoint
-- The person at the web tier, active, themself.
CREATE FUNCTION app.is_active_web_person() RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(app.is_web_login() AND app.current_actor_type() = 'user'
    AND EXISTS (SELECT 1 FROM org.memberships m WHERE m.organization_id = app.current_organization_id()
      AND m.id = app.current_membership_id() AND m.user_id = app.current_user_id() AND m.status = 'active'), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.is_active_web_person() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.is_active_web_person() TO ensemus_app;
--> statement-breakpoint
-- An owner or admin at the web tier, active, themself.
CREATE FUNCTION app.is_active_web_admin() RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(app.is_active_web_person() AND EXISTS (SELECT 1 FROM org.memberships m
    WHERE m.organization_id = app.current_organization_id() AND m.id = app.current_membership_id()
      AND m.role IN ('owner','admin')), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.is_active_web_admin() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.is_active_web_admin() TO ensemus_app;
--> statement-breakpoint

-- === The company's choice. Everyone in it may read it; an admin sets it.
GRANT SELECT, INSERT ON platform.telegram_settings TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (work_in_telegram, updated_by_membership_id, updated_at) ON platform.telegram_settings TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON platform.telegram_settings TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY admin_write ON platform.telegram_settings AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY admin_change ON platform.telegram_settings AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin())
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON platform.telegram_settings AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === A person's own chat for commands. Read by its person and the platform worker; made and removed by
-- its person only. Never changed in place.
GRANT SELECT, INSERT, DELETE ON platform.telegram_command_chats TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON platform.telegram_command_chats TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY chat_read ON platform.telegram_command_chats AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR (app.is_active_web_person() AND membership_id = app.current_membership_id()));
--> statement-breakpoint
CREATE POLICY chat_own_birth ON platform.telegram_command_chats AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND membership_id = app.current_membership_id()
    AND EXISTS (SELECT 1 FROM platform.telegram_settings s
      WHERE s.organization_id = telegram_command_chats.organization_id AND s.work_in_telegram)
    AND EXISTS (SELECT 1 FROM platform.alert_channels c
      WHERE c.organization_id = telegram_command_chats.organization_id AND c.id = telegram_command_chats.channel_id
        AND c.membership_id = telegram_command_chats.membership_id AND c.kind = 'telegram' AND c.status = 'active'
        AND c.telegram_chat_id = telegram_command_chats.telegram_chat_id));
--> statement-breakpoint
CREATE POLICY chat_own_removal ON platform.telegram_command_chats AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_active_web_person() AND membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON platform.telegram_command_chats AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === The queue, the codes and the replies belong to the platform worker alone at ensemus_app.
GRANT SELECT, UPDATE (status, result_code, settled_at) ON platform.telegram_commands TO ensemus_app;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON platform.telegram_refs TO ensemus_app;
--> statement-breakpoint
GRANT SELECT, INSERT ON platform.telegram_outbox TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON platform.telegram_commands TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY worker_only ON platform.telegram_commands AS RESTRICTIVE TO ensemus_app
  USING (app.is_platform_worker()) WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY tenant_scoped ON platform.telegram_refs TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY worker_only ON platform.telegram_refs AS RESTRICTIVE TO ensemus_app
  USING (app.is_platform_worker())
  WITH CHECK (app.is_platform_worker() AND expires_at <= now() + interval '1 day');
--> statement-breakpoint
CREATE POLICY tenant_scoped ON platform.telegram_outbox TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY worker_only ON platform.telegram_outbox AS RESTRICTIVE TO ensemus_app
  USING (app.is_platform_worker())
  WITH CHECK (app.is_platform_worker() AND status = 'queued' AND attempts = 0);
--> statement-breakpoint
CREATE POLICY agent_none ON platform.telegram_commands AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_none ON platform.telegram_refs AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_none ON platform.telegram_outbox AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === The alert sender. It learns which company a chat sends commands to, queues them, and sends replies.
GRANT SELECT ON platform.telegram_command_chats TO ensemus_mailer;
--> statement-breakpoint
GRANT SELECT ON platform.telegram_settings TO ensemus_mailer;
--> statement-breakpoint
GRANT SELECT (organization_id, channel_id, received_at), INSERT ON platform.telegram_commands TO ensemus_mailer;
--> statement-breakpoint
GRANT SELECT, UPDATE (status, attempts, settled_at), DELETE ON platform.telegram_outbox TO ensemus_mailer;
--> statement-breakpoint
CREATE POLICY alert_sender_read ON platform.telegram_command_chats FOR SELECT TO ensemus_mailer USING (true);
--> statement-breakpoint
CREATE POLICY alert_sender_read ON platform.telegram_settings FOR SELECT TO ensemus_mailer USING (true);
--> statement-breakpoint
CREATE POLICY alert_sender_count ON platform.telegram_commands FOR SELECT TO ensemus_mailer USING (true);
--> statement-breakpoint
-- Born pending, with its tenant bound, for a chat that is set up for commands in that company right now.
CREATE POLICY alert_sender_birth ON platform.telegram_commands FOR INSERT TO ensemus_mailer
  WITH CHECK (organization_id = app.current_organization_id() AND status = 'pending'
    AND result_code IS NULL AND settled_at IS NULL
    AND EXISTS (SELECT 1 FROM platform.telegram_command_chats chat
      JOIN platform.alert_channels c ON c.organization_id = chat.organization_id AND c.id = chat.channel_id
      JOIN platform.telegram_settings s ON s.organization_id = chat.organization_id
      WHERE chat.organization_id = telegram_commands.organization_id AND chat.channel_id = telegram_commands.channel_id
        AND chat.membership_id = telegram_commands.membership_id AND c.status = 'active'
        AND c.telegram_chat_id = chat.telegram_chat_id AND s.work_in_telegram));
--> statement-breakpoint
CREATE POLICY alert_sender ON platform.telegram_outbox FOR SELECT TO ensemus_mailer USING (true);
--> statement-breakpoint
CREATE POLICY alert_sender_progress ON platform.telegram_outbox FOR UPDATE TO ensemus_mailer
  USING (status = 'queued') WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY alert_sender_prune ON platform.telegram_outbox FOR DELETE TO ensemus_mailer
  USING (status IN ('sent','failed') AND settled_at < now() - interval '7 days');
--> statement-breakpoint
CREATE POLICY auth_restore_mailer ON platform.telegram_command_chats AS RESTRICTIVE TO ensemus_mailer
  USING (app.current_auth_restore_generation() IS NOT NULL)
  WITH CHECK (app.current_auth_restore_generation() IS NOT NULL);
--> statement-breakpoint
CREATE POLICY auth_restore_mailer ON platform.telegram_commands AS RESTRICTIVE TO ensemus_mailer
  USING (app.current_auth_restore_generation() IS NOT NULL)
  WITH CHECK (app.current_auth_restore_generation() IS NOT NULL);
--> statement-breakpoint
CREATE POLICY auth_restore_mailer ON platform.telegram_outbox AS RESTRICTIVE TO ensemus_mailer
  USING (app.current_auth_restore_generation() IS NOT NULL)
  WITH CHECK (app.current_auth_restore_generation() IS NOT NULL);
--> statement-breakpoint

-- === How a command and a reply may move: forward once, and nothing else about them changes.
CREATE FUNCTION platform.guard_telegram_progress() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  moving text[];
BEGIN
  IF TG_OP <> 'UPDATE' OR TG_RELID NOT IN ('platform.telegram_commands'::regclass, 'platform.telegram_outbox'::regclass) THEN
    RAISE EXCEPTION 'TELEGRAM_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_RELID = 'platform.telegram_commands'::regclass THEN
    moving := ARRAY['status','result_code','settled_at'];
    IF OLD.status <> 'pending' OR NEW.status NOT IN ('done','refused') THEN
      RAISE EXCEPTION 'TELEGRAM_COMMAND_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
  ELSE
    moving := ARRAY['status','attempts','settled_at'];
    IF OLD.status <> 'queued' OR NEW.attempts < OLD.attempts THEN
      RAISE EXCEPTION 'TELEGRAM_OUTBOX_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
  END IF;
  IF to_jsonb(NEW) - moving IS DISTINCT FROM to_jsonb(OLD) - moving THEN
    RAISE EXCEPTION 'TELEGRAM_ROW_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION platform.guard_telegram_progress() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER telegram_commands_00_guard BEFORE UPDATE ON platform.telegram_commands
  FOR EACH ROW EXECUTE FUNCTION platform.guard_telegram_progress();
--> statement-breakpoint
CREATE TRIGGER telegram_outbox_00_guard BEFORE UPDATE ON platform.telegram_outbox
  FOR EACH ROW EXECUTE FUNCTION platform.guard_telegram_progress();
--> statement-breakpoint

-- === Tenant content. Every other platform table is retained through erasure (0501). These name a
-- person's chat, their commands and the replies to them, so they become erasable the way 0862 did it.
DO $$ DECLARE definition text;header text:='CREATE OR REPLACE FUNCTION lifecycle.retained_table(';BEGIN
 definition:=pg_get_functiondef('lifecycle.retained_table(text,text)'::regprocedure);
 IF strpos(definition,header)<>1 OR strpos(definition,'telegram_')<>0 THEN
   RAISE EXCEPTION 'TELEGRAM_RETAINED_DEFINITION_CHANGED' USING ERRCODE='EN850';END IF;
 EXECUTE replace(definition,header,'CREATE OR REPLACE FUNCTION lifecycle.retained_table_before_telegram(');
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION lifecycle.retained_table_before_telegram(text,text) FROM PUBLIC;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION lifecycle.retained_table(p_schema text,p_table text) RETURNS boolean LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT CASE WHEN p_schema='platform' AND p_table IN('telegram_settings','telegram_command_chats',
   'telegram_commands','telegram_refs','telegram_outbox') THEN false
  ELSE lifecycle.retained_table_before_telegram(p_schema,p_table) END
$$;
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['platform.telegram_outbox','platform.telegram_refs',
  'platform.telegram_commands','platform.telegram_command_chats','platform.telegram_settings']);
--> statement-breakpoint
DO $$ BEGIN
 IF has_table_privilege('ensemus_mailer', 'platform.telegram_refs', 'SELECT')
   OR has_column_privilege('ensemus_mailer', 'platform.telegram_commands', 'body', 'SELECT')
   OR has_table_privilege('ensemus_app', 'platform.telegram_commands', 'INSERT')
   OR has_table_privilege('ensemus_app', 'platform.telegram_command_chats', 'UPDATE') THEN
   RAISE EXCEPTION 'TELEGRAM_COMMANDS_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
