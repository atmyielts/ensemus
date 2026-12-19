-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-046. A person's message to an assistant, one per run, written with the run it starts. Only its sender
-- writes it, at the web tier, in the transaction that starts their own new top-level run on that work. Only
-- its sender, and that person's later top-level runs on the same work, read it. Nothing changes it.
CREATE TABLE "ai"."run_messages" (
	"organization_id" uuid NOT NULL,
	"agent_run_id" uuid NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "run_messages_pk" PRIMARY KEY("organization_id","agent_run_id"),
	CONSTRAINT "run_messages_body_check" CHECK (char_length("ai"."run_messages"."body") between 1 and 4000)
);
--> statement-breakpoint
ALTER TABLE "ai"."run_messages" ADD CONSTRAINT "run_messages_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "ai"."run_messages" ADD CONSTRAINT "run_messages_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "run_messages_work_idx" ON "ai"."run_messages" USING btree ("organization_id","work_unit_id","membership_id","created_at");
--> statement-breakpoint

ALTER TABLE ai.run_messages ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE ai.run_messages FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- No UPDATE and no DELETE: what was said to a run stays as it was said, until the company is erased.
GRANT SELECT, INSERT ON ai.run_messages TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON ai.run_messages TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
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
          AND run_messages.created_at <= cur.created_at)));
--> statement-breakpoint
CREATE POLICY message_birth ON ai.run_messages AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_web_login() AND app.current_actor_type() = 'user'
    AND membership_id = app.current_membership_id()
    AND EXISTS (SELECT 1 FROM ai.agent_runs r
      WHERE r.organization_id = run_messages.organization_id AND r.id = run_messages.agent_run_id
        AND r.initiator_membership_id = app.current_membership_id()
        AND r.work_unit_id = run_messages.work_unit_id
        AND r.parent_run_id IS NULL AND r.status = 'queued' AND r.created_at = now()));
--> statement-breakpoint
CREATE POLICY agent_none_write ON ai.run_messages AS RESTRICTIVE FOR INSERT TO ensemus_agent
  WITH CHECK (false);
--> statement-breakpoint

-- === Tenant content: the eraser, the counts-only erasure projection and restore admission, as 0860 did.
DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'RUN_MESSAGE_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON ai.run_messages TO ensemus_eraser;
  CREATE POLICY eraser_delete ON ai.run_messages TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''ai.run_messages''') <> 0 THEN
    RAISE EXCEPTION 'RUN_MESSAGE_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor, '''ai.run_messages'',' || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  IF lifecycle.retained_table('ai', 'run_messages')
    OR NOT has_table_privilege('ensemus_eraser', 'ai.run_messages', 'DELETE')
    OR has_column_privilege('ensemus_eraser', 'ai.run_messages', 'body', 'SELECT')
    OR has_table_privilege('public', 'ai.run_messages', 'SELECT,INSERT,UPDATE,DELETE')
    OR has_table_privilege('ensemus_app', 'ai.run_messages', 'UPDATE,DELETE')
    OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'ai.run_messages'::regclass
      AND relrowsecurity AND relforcerowsecurity)
    OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'ai.run_messages'::regclass
      AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
    RAISE EXCEPTION 'RUN_MESSAGE_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
