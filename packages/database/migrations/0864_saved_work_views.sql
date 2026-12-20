-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-045. A person's own named work filters. Each holds the work list's query and nothing it found, is
-- seen, made and removed only by its own person at the web tier, and never changed in place.
CREATE TABLE "work"."saved_work_views" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"membership_id" uuid NOT NULL,
	"name" text NOT NULL,
	"query" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_work_views_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "saved_work_views_name_check" CHECK (char_length("work"."saved_work_views"."name") between 1 and 60),
	CONSTRAINT "saved_work_views_query_check" CHECK (char_length("work"."saved_work_views"."query") <= 600 and "work"."saved_work_views"."query" ~ '^[A-Za-z0-9=&%._~+-]*$')
);
--> statement-breakpoint
ALTER TABLE "work"."saved_work_views" ADD CONSTRAINT "saved_work_views_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."saved_work_views" ADD CONSTRAINT "saved_work_views_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "saved_work_views_name_idx" ON "work"."saved_work_views" USING btree ("organization_id","membership_id","name");
--> statement-breakpoint

ALTER TABLE work.saved_work_views ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.saved_work_views FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- No UPDATE: a view is replaced, never edited, so its owner can never be moved.
GRANT SELECT, INSERT, DELETE ON work.saved_work_views TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.saved_work_views TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY own_view ON work.saved_work_views AS RESTRICTIVE TO ensemus_app
  USING (app.is_web_login() AND app.current_actor_type() = 'user'
    AND membership_id = app.current_membership_id()
    AND EXISTS (SELECT 1 FROM org.memberships m WHERE m.organization_id = saved_work_views.organization_id
      AND m.id = app.current_membership_id() AND m.user_id = app.current_user_id() AND m.status = 'active'))
  WITH CHECK (app.is_web_login() AND app.current_actor_type() = 'user'
    AND membership_id = app.current_membership_id()
    AND EXISTS (SELECT 1 FROM org.memberships m WHERE m.organization_id = saved_work_views.organization_id
      AND m.id = app.current_membership_id() AND m.user_id = app.current_user_id() AND m.status = 'active'));
--> statement-breakpoint
CREATE POLICY agent_none ON work.saved_work_views AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === Tenant content: the eraser, the counts-only erasure projection and restore admission, as 0860 did.
DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'SAVED_VIEW_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON work.saved_work_views TO ensemus_eraser;
  CREATE POLICY eraser_delete ON work.saved_work_views TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''work.saved_work_views''') <> 0 THEN
    RAISE EXCEPTION 'SAVED_VIEW_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor, '''work.saved_work_views'',' || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  IF lifecycle.retained_table('work', 'saved_work_views')
    OR NOT has_table_privilege('ensemus_eraser', 'work.saved_work_views', 'DELETE')
    OR has_column_privilege('ensemus_eraser', 'work.saved_work_views', 'query', 'SELECT')
    OR has_table_privilege('public', 'work.saved_work_views', 'SELECT,INSERT,UPDATE,DELETE')
    OR has_table_privilege('ensemus_app', 'work.saved_work_views', 'UPDATE')
    OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'work.saved_work_views'::regclass
      AND relrowsecurity AND relforcerowsecurity)
    OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'work.saved_work_views'::regclass
      AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
    RAISE EXCEPTION 'SAVED_VIEW_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
