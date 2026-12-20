-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-079. An assistant for every employee, and conversations that owners and admins can check.
--   ai.assistant_settings   the company's choices: which published assistant everyone gets, whether people may
--                           approve their own assistant's everyday email, and whether Home may listen. Anyone in
--                           the company reads it, its assistants included. An owner or admin writes it, and only
--                           an owner may let people approve their own.
--   ai.personal_assistants  what one person calls theirs and how they like it to work. Theirs alone: no owner,
--                           admin or worker reads it. A run they started reads their own row and no other.
--   ai.run_messages         gains `reviewable`. From here every message is born true, because the box it was
--                           typed in says owners and admins can read it. Older rows stay false: their page
--                           promised "Only you see these", so nobody else ever reads them.
-- Owners and admins read a reviewable message only at the web, signed in as themselves, and only on work they
-- can read, so restricted work they are not on stays closed to them too. Opening someone's conversation writes
-- an audit record in the same transaction (the application does that; a policy cannot).
CREATE TABLE "ai"."assistant_settings" (
	"organization_id" uuid NOT NULL,
	"definition_id" uuid,
	"self_approve_email" boolean DEFAULT false NOT NULL,
	"voice_typing" boolean DEFAULT false NOT NULL,
	"updated_by_membership_id" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assistant_settings_pk" PRIMARY KEY("organization_id"),
	CONSTRAINT "assistant_settings_check" CHECK ("ai"."assistant_settings"."definition_id" is not null or not "ai"."assistant_settings"."self_approve_email")
);
--> statement-breakpoint
CREATE TABLE "ai"."personal_assistants" (
	"organization_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"name" text,
	"notes" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "personal_assistants_pk" PRIMARY KEY("organization_id","membership_id"),
	CONSTRAINT "personal_assistants_check" CHECK (("ai"."personal_assistants"."name" is null or char_length("ai"."personal_assistants"."name") between 1 and 40)
		and ("ai"."personal_assistants"."notes" is null or char_length("ai"."personal_assistants"."notes") between 1 and 1000))
);
--> statement-breakpoint
ALTER TABLE "ai"."assistant_settings" ADD CONSTRAINT "assistant_settings_organization_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai"."assistant_settings" ADD CONSTRAINT "assistant_settings_person_fk" FOREIGN KEY ("organization_id","updated_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai"."personal_assistants" ADD CONSTRAINT "personal_assistants_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE ai.assistant_settings ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE ai.assistant_settings FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE ai.personal_assistants ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE ai.personal_assistants FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- === The company's choices.
GRANT SELECT, INSERT ON ai.assistant_settings TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (definition_id, self_approve_email, voice_typing, updated_by_membership_id, updated_at) ON ai.assistant_settings TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON ai.assistant_settings TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY admin_write ON ai.assistant_settings AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY admin_change ON ai.assistant_settings AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_admin())
  WITH CHECK (app.is_active_web_admin() AND updated_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON ai.assistant_settings AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION ai.guard_assistant_settings() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'ai.assistant_settings'::regclass OR TG_OP NOT IN ('INSERT','UPDATE') THEN
    RAISE EXCEPTION 'ASSISTANT_SETTINGS_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_OP = 'UPDATE' AND NEW.organization_id IS DISTINCT FROM OLD.organization_id THEN
    RAISE EXCEPTION 'ASSISTANT_SETTINGS_FIXED' USING ERRCODE = '42501'; END IF;
  -- Turning it on, or keeping it on while the assistant behind it changes, is an owner's choice alone.
  IF NEW.self_approve_email AND (TG_OP = 'INSERT' OR NOT OLD.self_approve_email
      OR NEW.definition_id IS DISTINCT FROM OLD.definition_id)
    AND NOT EXISTS (SELECT 1 FROM org.memberships m WHERE m.organization_id = NEW.organization_id
      AND m.id = app.current_membership_id() AND m.user_id = app.current_user_id()
      AND m.status = 'active' AND m.role = 'owner') THEN
    RAISE EXCEPTION 'ASSISTANT_SELF_APPROVAL_OWNER_ONLY' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION ai.guard_assistant_settings() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER assistant_settings_00_guard BEFORE INSERT OR UPDATE ON ai.assistant_settings
  FOR EACH ROW EXECUTE FUNCTION ai.guard_assistant_settings();
--> statement-breakpoint

-- === A person's own assistant.
GRANT SELECT, INSERT ON ai.personal_assistants TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (name, notes, updated_at) ON ai.personal_assistants TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON ai.personal_assistants TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY own_read ON ai.personal_assistants AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (membership_id = app.current_membership_id() AND (app.is_active_web_person()
    OR (session_user = 'ensemus_agent' AND current_user = 'ensemus_agent' AND app.current_actor_type() = 'agent'
      AND EXISTS (SELECT 1 FROM ai.agent_runs cur WHERE cur.organization_id = personal_assistants.organization_id
        AND cur.id::text = current_setting('app.agent_run_id', true)
        AND cur.initiator_membership_id = app.current_membership_id() AND cur.parent_run_id IS NULL))));
--> statement-breakpoint
CREATE POLICY own_birth ON ai.personal_assistants AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY own_change ON ai.personal_assistants AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_person() AND membership_id = app.current_membership_id())
  WITH CHECK (app.is_active_web_person() AND membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON ai.personal_assistants AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['ai.assistant_settings','ai.personal_assistants']);
--> statement-breakpoint
-- Adopting asks for a policy that gives an assistant nothing. Both tables are then opened for reading only: the
-- settings, which decide who may be asked to approve, and the person's own row through own_read above.
DROP POLICY agent_none ON ai.assistant_settings;
--> statement-breakpoint
DROP POLICY agent_none ON ai.personal_assistants;
--> statement-breakpoint
CREATE POLICY agent_no_birth ON ai.assistant_settings AS RESTRICTIVE FOR INSERT TO ensemus_agent WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_no_change ON ai.assistant_settings AS RESTRICTIVE FOR UPDATE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_no_birth ON ai.personal_assistants AS RESTRICTIVE FOR INSERT TO ensemus_agent WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_no_change ON ai.personal_assistants AS RESTRICTIVE FOR UPDATE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === Changing what your assistant wrote, before it goes.
-- The person who asked may put their own words in an email still waiting for its approval. That is a new intent
-- with a new approval, as any change is (0063), and the run that wrote the first one waits for the new one
-- instead. The web tier may move those two links and nothing else, on the person's own waiting run, onto an
-- intent they made themselves that replaces exactly the one the run was waiting for.
GRANT UPDATE (approval_id, external_action_id, updated_at) ON ai.tool_proposals TO ensemus_app;
--> statement-breakpoint
CREATE FUNCTION ai.guard_proposal_edit() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'ai.tool_proposals'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'PROPOSAL_EDIT_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  -- The agent role keeps exactly what 0101 gave it, and the migrator's own maintenance is its own.
  IF session_user IN ('ensemus_agent','ensemus_migrator') THEN RETURN NEW; END IF;
  IF NOT app.is_active_web_person() OR OLD.status <> 'awaiting_approval' OR NEW.status <> OLD.status
    OR OLD.tool_id <> 'email.send' OR OLD.external_action_id IS NULL OR OLD.approval_id IS NULL
    OR (to_jsonb(NEW) - ARRAY['approval_id','external_action_id','updated_at'])
      IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['approval_id','external_action_id','updated_at'])
    OR NOT EXISTS (SELECT 1 FROM ai.agent_runs r
      WHERE r.organization_id = NEW.organization_id AND r.id = NEW.run_id AND r.parent_run_id IS NULL
        AND r.initiator_membership_id = app.current_membership_id()
        AND r.status IN ('running','waiting_for_approval'))
    OR NOT EXISTS (SELECT 1 FROM integrations.external_actions was
      WHERE was.organization_id = OLD.organization_id AND was.id = OLD.external_action_id AND was.status = 'cancelled')
    OR NOT EXISTS (SELECT 1 FROM integrations.external_actions now_waiting
      JOIN work.approvals a ON a.organization_id = now_waiting.organization_id AND a.id = now_waiting.approval_id
      WHERE now_waiting.organization_id = NEW.organization_id AND now_waiting.id = NEW.external_action_id
        AND now_waiting.approval_id = NEW.approval_id AND now_waiting.supersedes_id = OLD.external_action_id
        AND now_waiting.created_by_membership_id = app.current_membership_id()
        AND now_waiting.status = 'awaiting_approval' AND now_waiting.tool_name = OLD.tool_id
        AND a.status = 'pending' AND a.requested_by_membership_id = app.current_membership_id()) THEN
    RAISE EXCEPTION 'PROPOSAL_EDIT_REFUSED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION ai.guard_proposal_edit() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER tool_proposals_00_edit BEFORE UPDATE ON ai.tool_proposals
  FOR EACH ROW EXECUTE FUNCTION ai.guard_proposal_edit();
--> statement-breakpoint

-- === What people say to assistants, checkable from now on.
ALTER TABLE ai.run_messages ADD COLUMN "reviewable" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
CREATE INDEX "run_messages_person_idx" ON "ai"."run_messages" USING btree ("organization_id","membership_id","created_at");
--> statement-breakpoint
DROP POLICY message_read ON ai.run_messages;
--> statement-breakpoint
CREATE POLICY message_read ON ai.run_messages AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (
    (app.is_web_login() AND app.current_actor_type() = 'user'
      AND membership_id = app.current_membership_id()
      AND EXISTS (SELECT 1 FROM org.memberships m WHERE m.organization_id = run_messages.organization_id
        AND m.id = app.current_membership_id() AND m.user_id = app.current_user_id() AND m.status = 'active'))
    OR (session_user = 'ensemus_agent' AND current_user = 'ensemus_agent' AND app.current_actor_type() = 'agent'
      AND membership_id = app.current_membership_id()
      AND EXISTS (SELECT 1 FROM ai.agent_runs cur
        WHERE cur.organization_id = run_messages.organization_id
          AND cur.id::text = current_setting('app.agent_run_id', true)
          AND cur.initiator_membership_id = app.current_membership_id()
          AND cur.parent_run_id IS NULL
          AND cur.work_unit_id = run_messages.work_unit_id
          AND run_messages.created_at <= cur.created_at))
    OR (reviewable AND app.is_active_web_admin()
      AND knowledge.can_read_work(work_unit_id, app.current_membership_id())));
--> statement-breakpoint
DROP POLICY message_birth ON ai.run_messages;
--> statement-breakpoint
CREATE POLICY message_birth ON ai.run_messages AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_web_login() AND app.current_actor_type() = 'user' AND reviewable
    AND membership_id = app.current_membership_id()
    AND EXISTS (SELECT 1 FROM ai.agent_runs r
      WHERE r.organization_id = run_messages.organization_id AND r.id = run_messages.agent_run_id
        AND r.initiator_membership_id = app.current_membership_id()
        AND r.work_unit_id = run_messages.work_unit_id
        AND r.parent_run_id IS NULL AND r.status = 'queued' AND r.created_at = now()));
--> statement-breakpoint
DO $$ BEGIN
  IF has_table_privilege('ensemus_app', 'ai.run_messages', 'UPDATE')
    OR has_column_privilege('ensemus_app', 'ai.run_messages', 'reviewable', 'UPDATE')
    OR has_table_privilege('ensemus_app', 'ai.personal_assistants', 'DELETE')
    OR has_table_privilege('public', 'ai.assistant_settings', 'SELECT,INSERT,UPDATE,DELETE')
    OR has_column_privilege('ensemus_eraser', 'ai.personal_assistants', 'notes', 'SELECT') THEN
    RAISE EXCEPTION 'PERSONAL_ASSISTANTS_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
