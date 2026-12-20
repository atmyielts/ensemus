-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-047. A ready-made example company added to an organization: which kind, who added it, and the
-- clients, project and work it made, so it can be removed later. Only an owner or admin, as themselves at
-- the web tier, adds or removes one. Removing records who did it and when; nothing else ever changes.
CREATE TABLE "experience"."starter_sets" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"installed_by_membership_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"client_ids" uuid[] NOT NULL,
	"work_ids" uuid[] NOT NULL,
	"installed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"removed_at" timestamp with time zone,
	"removed_by_membership_id" uuid,
	CONSTRAINT "starter_sets_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "starter_sets_kind_check" CHECK ("experience"."starter_sets"."kind" in ('agency','clinic','shop')),
	CONSTRAINT "starter_sets_size_check" CHECK (cardinality("experience"."starter_sets"."client_ids") between 1 and 5 and cardinality("experience"."starter_sets"."work_ids") between 1 and 12),
	CONSTRAINT "starter_sets_removed_check" CHECK (("experience"."starter_sets"."removed_at" is null) = ("experience"."starter_sets"."removed_by_membership_id" is null))
);
--> statement-breakpoint
ALTER TABLE "experience"."starter_sets" ADD CONSTRAINT "starter_sets_installer_fk" FOREIGN KEY ("organization_id","installed_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "experience"."starter_sets" ADD CONSTRAINT "starter_sets_remover_fk" FOREIGN KEY ("organization_id","removed_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "experience"."starter_sets" ADD CONSTRAINT "starter_sets_project_fk" FOREIGN KEY ("organization_id","project_id") REFERENCES "work"."projects"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "starter_sets_one_live_idx" ON "experience"."starter_sets" USING btree ("organization_id","kind") WHERE "experience"."starter_sets"."removed_at" is null;
--> statement-breakpoint

ALTER TABLE experience.starter_sets ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE experience.starter_sets FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON experience.starter_sets TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (removed_at, removed_by_membership_id) ON experience.starter_sets TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON experience.starter_sets TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
-- Who may add or remove one: an active owner or admin, as themselves, at the web tier.
CREATE FUNCTION experience.starter_manager() RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(app.is_web_login() AND app.current_actor_type() = 'user'
    AND EXISTS (SELECT 1 FROM org.memberships m
      WHERE m.organization_id = app.current_organization_id() AND m.id = app.current_membership_id()
        AND m.user_id = app.current_user_id() AND m.status = 'active' AND m.role IN ('owner','admin')), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION experience.starter_manager() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION experience.starter_manager() TO ensemus_app;
--> statement-breakpoint
CREATE POLICY starter_read ON experience.starter_sets AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (experience.starter_manager());
--> statement-breakpoint
CREATE POLICY starter_birth ON experience.starter_sets AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (experience.starter_manager() AND installed_by_membership_id = app.current_membership_id()
    AND removed_at IS NULL AND removed_by_membership_id IS NULL);
--> statement-breakpoint
CREATE POLICY starter_removal ON experience.starter_sets AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (experience.starter_manager() AND removed_at IS NULL)
  WITH CHECK (experience.starter_manager() AND removed_by_membership_id = app.current_membership_id()
    AND removed_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON experience.starter_sets AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'STARTER_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON experience.starter_sets TO ensemus_eraser;
  CREATE POLICY eraser_delete ON experience.starter_sets TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''experience.starter_sets''') <> 0 THEN
    RAISE EXCEPTION 'STARTER_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor, '''experience.starter_sets'',' || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  IF lifecycle.retained_table('experience', 'starter_sets')
    OR NOT has_table_privilege('ensemus_eraser', 'experience.starter_sets', 'DELETE')
    OR has_table_privilege('public', 'experience.starter_sets', 'SELECT,INSERT,UPDATE,DELETE')
    OR has_table_privilege('ensemus_app', 'experience.starter_sets', 'DELETE')
    OR has_column_privilege('ensemus_app', 'experience.starter_sets', 'kind', 'UPDATE')
    OR has_function_privilege('public', 'experience.starter_manager()', 'EXECUTE')
    OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'experience.starter_sets'::regclass
      AND relrowsecurity AND relforcerowsecurity)
    OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'experience.starter_sets'::regclass
      AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
    RAISE EXCEPTION 'STARTER_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
