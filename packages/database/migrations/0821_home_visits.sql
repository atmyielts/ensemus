-- FLAGGED FOR HUMAN SECURITY REVIEW
-- PROPOSED SECURITY SQL (ADR-024 D4, ADR-032 D7). Not yet reviewed by a person.
-- When someone was last on Home, so Home can say what changed since. Two times and nothing else: no page,
-- no address and no history. Only that person, signed in as themselves, can read or move their own row, so
-- it can never become a record of who was here for anyone else.
CREATE TABLE "experience"."home_visits" (
	"organization_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"since_at" timestamp with time zone NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "home_visits_organization_id_membership_id_pk" PRIMARY KEY("organization_id","membership_id"),
	CONSTRAINT "home_visits_order_check" CHECK ("experience"."home_visits"."since_at" <= "experience"."home_visits"."seen_at")
);
--> statement-breakpoint
ALTER TABLE "experience"."home_visits" ADD CONSTRAINT "home_visits_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "experience"."home_visits" ADD CONSTRAINT "home_visits_member_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE experience.home_visits ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE experience.home_visits FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON experience.home_visits TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (since_at, seen_at) ON experience.home_visits TO ensemus_app;
--> statement-breakpoint
CREATE POLICY own_visit ON experience.home_visits TO ensemus_app
  USING (organization_id = app.current_organization_id() AND membership_id = app.current_membership_id()
    AND app.current_actor_type() = 'user')
  WITH CHECK (organization_id = app.current_organization_id() AND membership_id = app.current_membership_id()
    AND app.current_actor_type() = 'user');
--> statement-breakpoint
CREATE POLICY agent_none ON experience.home_visits AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
-- The eraser, the counts-only erasure projection and restore admission, exactly as 0820 did for comments.
DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'VISIT_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON experience.home_visits TO ensemus_eraser;
  CREATE POLICY eraser_delete ON experience.home_visits TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''experience.home_visits''') <> 0 THEN
    RAISE EXCEPTION 'VISIT_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor, '''experience.home_visits'',' || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  IF NOT has_table_privilege('ensemus_eraser', 'experience.home_visits', 'DELETE')
    OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'experience.home_visits'::regclass
      AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
    RAISE EXCEPTION 'VISIT_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
