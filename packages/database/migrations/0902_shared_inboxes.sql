-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-054. Shared inboxes: mail forwarded to a secret address is kept, filed as work by a triage assistant
-- acting as the inbox's person, and answered only by a reply a second person approves.
--   ensemus_app (web)    an owner or admin, themself, makes, changes, pauses and removes an inbox. The
--                        inbox's person and its approver read it and its messages. Nobody else does.
--   (no session)         an inbox's forwarding address, by the SHA-256 of its secret, may add one new
--                        message to that inbox while it is active, and nothing else (message_intake).
--   ensemus_worker       the platform worker reads inboxes and messages, files them, records the work and
--                        the reply it made, and pauses an inbox whose person left. It acts on work only as
--                        the inbox's person (delegated), through the ordinary rules.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."shared_inboxes" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"address_label" text NOT NULL,
	"owner_membership_id" uuid NOT NULL,
	"approver_membership_id" uuid,
	"reply_connection_id" uuid,
	"project_id" uuid,
	"signature" text DEFAULT '' NOT NULL,
	"intake_token_sha256" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"stop_code" text,
	"version" integer DEFAULT 1 NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shared_inboxes_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "shared_inboxes_name_check" CHECK (char_length("work"."shared_inboxes"."name") between 1 and 80
		and char_length("work"."shared_inboxes"."address_label") between 1 and 254
		and char_length("work"."shared_inboxes"."signature") <= 120),
	CONSTRAINT "shared_inboxes_people_check" CHECK ("work"."shared_inboxes"."approver_membership_id" is null
		or "work"."shared_inboxes"."approver_membership_id" <> "work"."shared_inboxes"."owner_membership_id"),
	CONSTRAINT "shared_inboxes_reply_check" CHECK (("work"."shared_inboxes"."reply_connection_id" is null)
		= ("work"."shared_inboxes"."approver_membership_id" is null)),
	CONSTRAINT "shared_inboxes_token_check" CHECK ("work"."shared_inboxes"."intake_token_sha256" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "shared_inboxes_status_check" CHECK ("work"."shared_inboxes"."status" in ('active','paused')
		and ("work"."shared_inboxes"."stop_code" is null or "work"."shared_inboxes"."stop_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
CREATE TABLE "work"."shared_inbox_messages" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"inbox_id" uuid NOT NULL,
	"message_key" text NOT NULL,
	"from_address" text NOT NULL,
	"from_name" text,
	"subject" text DEFAULT '' NOT NULL,
	"body_text" text DEFAULT '' NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"category" text,
	"urgent" boolean DEFAULT false NOT NULL,
	"language" text,
	"work_unit_id" uuid,
	"reply_action_id" uuid,
	"result_code" text,
	"filed_at" timestamp with time zone,
	CONSTRAINT "shared_inbox_messages_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "shared_inbox_messages_key_check" CHECK ("work"."shared_inbox_messages"."message_key" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "shared_inbox_messages_text_check" CHECK (char_length("work"."shared_inbox_messages"."from_address") between 3 and 320
		and ("work"."shared_inbox_messages"."from_name" is null or char_length("work"."shared_inbox_messages"."from_name") <= 120)
		and char_length("work"."shared_inbox_messages"."subject") <= 200
		and char_length("work"."shared_inbox_messages"."body_text") <= 20000),
	CONSTRAINT "shared_inbox_messages_status_check" CHECK ("work"."shared_inbox_messages"."status" in ('new','filed','skipped')
		and ("work"."shared_inbox_messages"."status" = 'new') = ("work"."shared_inbox_messages"."filed_at" is null)
		and ("work"."shared_inbox_messages"."category" is null or "work"."shared_inbox_messages"."category" in ('invoice','order','complaint','question','other'))
		and ("work"."shared_inbox_messages"."language" is null or "work"."shared_inbox_messages"."language" in ('en','ru','uz'))
		and ("work"."shared_inbox_messages"."result_code" is null or "work"."shared_inbox_messages"."result_code" ~ '^[A-Z_]{1,40}$'))
);
--> statement-breakpoint
ALTER TABLE "work"."shared_inboxes" ADD CONSTRAINT "shared_inboxes_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."shared_inboxes" ADD CONSTRAINT "shared_inboxes_owner_fk" FOREIGN KEY ("organization_id","owner_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."shared_inboxes" ADD CONSTRAINT "shared_inboxes_approver_fk" FOREIGN KEY ("organization_id","approver_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."shared_inboxes" ADD CONSTRAINT "shared_inboxes_creator_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."shared_inbox_messages" ADD CONSTRAINT "shared_inbox_messages_inbox_fk" FOREIGN KEY ("organization_id","inbox_id") REFERENCES "work"."shared_inboxes"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "shared_inboxes_token_idx" ON "work"."shared_inboxes" USING btree ("intake_token_sha256");
--> statement-breakpoint
CREATE UNIQUE INDEX "shared_inbox_messages_key_idx" ON "work"."shared_inbox_messages" USING btree ("organization_id","inbox_id","message_key");
--> statement-breakpoint
CREATE INDEX "shared_inbox_messages_new_idx" ON "work"."shared_inbox_messages" USING btree ("organization_id","status","received_at");
--> statement-breakpoint

ALTER TABLE work.shared_inboxes ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.shared_inboxes FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.shared_inbox_messages ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.shared_inbox_messages FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

CREATE FUNCTION work.inbox_intake_matches(p_hash text) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(p_hash IS NOT NULL AND app.is_web_login() AND app.current_actor_type() = 'service'
    AND p_hash = nullif(current_setting('app.inbox_intake_hash', true), ''), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.inbox_intake_matches(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.inbox_intake_matches(text) TO ensemus_app;
--> statement-breakpoint
-- The inbox's own person or approver, at the web tier, active.
CREATE FUNCTION work.is_inbox_person(p_owner uuid, p_approver uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(app.is_active_web_person()
    AND app.current_membership_id() IN (p_owner, p_approver), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.is_inbox_person(uuid, uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.is_inbox_person(uuid, uuid) TO ensemus_app;
--> statement-breakpoint

-- === Inboxes
GRANT SELECT, INSERT, DELETE ON work.shared_inboxes TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (name, address_label, approver_membership_id, reply_connection_id, project_id, signature,
  status, stop_code, version, updated_at) ON work.shared_inboxes TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.shared_inboxes TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY intake_lookup ON work.shared_inboxes FOR SELECT TO ensemus_app
  USING (status = 'active' AND work.inbox_intake_matches(intake_token_sha256));
--> statement-breakpoint
CREATE POLICY inbox_read ON work.shared_inboxes AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR app.is_active_web_admin()
    OR work.is_inbox_person(owner_membership_id, approver_membership_id)
    OR (status = 'active' AND work.inbox_intake_matches(intake_token_sha256)));
--> statement-breakpoint
CREATE POLICY inbox_birth ON work.shared_inboxes AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id()
    AND status = 'active' AND stop_code IS NULL AND version = 1);
--> statement-breakpoint
CREATE POLICY inbox_change ON work.shared_inboxes AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin() OR app.is_platform_worker())
  WITH CHECK (app.is_active_web_admin()
    OR (app.is_platform_worker() AND status = 'paused' AND stop_code IS NOT NULL));
--> statement-breakpoint
CREATE POLICY inbox_removal ON work.shared_inboxes AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_active_web_admin());
--> statement-breakpoint
CREATE POLICY agent_none ON work.shared_inboxes AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === Messages
GRANT SELECT, INSERT ON work.shared_inbox_messages TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (status, category, urgent, language, work_unit_id, reply_action_id, result_code, filed_at)
  ON work.shared_inbox_messages TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.shared_inbox_messages TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
-- An inbox's forwarding address also sees what waits in its inbox, so the cap below counts what is there.
CREATE POLICY message_read ON work.shared_inbox_messages AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker() OR EXISTS (SELECT 1 FROM work.shared_inboxes i
    WHERE i.organization_id = shared_inbox_messages.organization_id AND i.id = shared_inbox_messages.inbox_id
      AND (app.is_active_web_admin() OR work.is_inbox_person(i.owner_membership_id, i.approver_membership_id)
        OR (shared_inbox_messages.status = 'new' AND i.status = 'active'
          AND work.inbox_intake_matches(i.intake_token_sha256)))));
--> statement-breakpoint
-- Born new, by an active inbox's own forwarding address, while fewer than 500 wait in it.
CREATE POLICY message_intake ON work.shared_inbox_messages AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (status = 'new' AND filed_at IS NULL AND category IS NULL AND work_unit_id IS NULL
    AND reply_action_id IS NULL AND result_code IS NULL
    AND EXISTS (SELECT 1 FROM work.shared_inboxes i
      WHERE i.organization_id = shared_inbox_messages.organization_id AND i.id = shared_inbox_messages.inbox_id
        AND i.status = 'active' AND work.inbox_intake_matches(i.intake_token_sha256))
    AND (SELECT count(*) FROM work.shared_inbox_messages waiting
      WHERE waiting.organization_id = shared_inbox_messages.organization_id
        AND waiting.inbox_id = shared_inbox_messages.inbox_id AND waiting.status = 'new') < 500);
--> statement-breakpoint
CREATE POLICY message_filing ON work.shared_inbox_messages AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND status = 'new')
  WITH CHECK (app.is_platform_worker() AND status IN ('filed','skipped') AND filed_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.shared_inbox_messages AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

CREATE FUNCTION work.guard_shared_inbox_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP <> 'UPDATE' THEN RAISE EXCEPTION 'INBOX_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_RELID = 'work.shared_inboxes'::regclass THEN
    IF NEW.organization_id <> OLD.organization_id OR NEW.id <> OLD.id
      OR NEW.owner_membership_id <> OLD.owner_membership_id
      OR NEW.created_by_membership_id <> OLD.created_by_membership_id
      OR NEW.intake_token_sha256 <> OLD.intake_token_sha256 OR NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'INBOX_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.shared_inbox_messages'::regclass THEN
    IF (to_jsonb(NEW) - ARRAY['status','category','urgent','language','work_unit_id','reply_action_id','result_code','filed_at'])
       IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','category','urgent','language','work_unit_id','reply_action_id','result_code','filed_at'])
      OR OLD.status <> 'new' THEN
      RAISE EXCEPTION 'INBOX_MESSAGE_FIXED' USING ERRCODE = '42501'; END IF;
  ELSE
    RAISE EXCEPTION 'INBOX_GUARD_TARGET_INVALID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_shared_inbox_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER shared_inboxes_00_guard BEFORE UPDATE ON work.shared_inboxes
  FOR EACH ROW EXECUTE FUNCTION work.guard_shared_inbox_change();
--> statement-breakpoint
CREATE TRIGGER shared_inbox_messages_00_guard BEFORE UPDATE ON work.shared_inbox_messages
  FOR EACH ROW EXECUTE FUNCTION work.guard_shared_inbox_change();
--> statement-breakpoint

SELECT lifecycle.adopt_erasable_tables(ARRAY['work.shared_inbox_messages','work.shared_inboxes']);
--> statement-breakpoint
DO $$ BEGIN
 IF has_column_privilege('ensemus_app', 'work.shared_inboxes', 'intake_token_sha256', 'UPDATE')
   OR has_column_privilege('ensemus_app', 'work.shared_inboxes', 'owner_membership_id', 'UPDATE')
   OR has_table_privilege('ensemus_app', 'work.shared_inbox_messages', 'DELETE') THEN
   RAISE EXCEPTION 'SHARED_INBOX_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
