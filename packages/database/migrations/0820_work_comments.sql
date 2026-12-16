-- FLAGGED FOR HUMAN SECURITY REVIEW
-- PROPOSED SECURITY SQL (ADR-024 D4, ADR-026, ADR-027 D1, ADR-032 D6/D7). Not yet reviewed by a person.
-- Comments on a piece of work. They are free text under the work's own access rules, like a transition's
-- reason (0746), and they go the way a file goes: a deletion leaves a tombstone, a legal hold refuses it,
-- retention can remove them, and an erased company's comments are erased.
--
-- Who does what:
--   a person        reads the comments on work they can read, writes there as themselves, and changes or
--                   deletes only their own.
--   ensemus_worker  reads them for an export, and deletes one that retention or a restore requires.
--   ensemus_agent   nothing at all. What people say to each other about work is never a model's input.
CREATE TABLE "work"."work_comments" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"author_membership_id" uuid NOT NULL,
	"body" text NOT NULL,
	"mentioned_membership_ids" uuid[] DEFAULT '{}' NOT NULL,
	"version" bigint DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"edited_at" timestamp with time zone,
	CONSTRAINT "work_comments_organization_id_id_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "work_comments_body_check" CHECK (char_length("work"."work_comments"."body") between 1 and 4000),
	CONSTRAINT "work_comments_mentions_check" CHECK (cardinality("work"."work_comments"."mentioned_membership_ids") <= 20),
	CONSTRAINT "work_comments_version_check" CHECK ("work"."work_comments"."version" > 0)
);
--> statement-breakpoint
ALTER TABLE "work"."work_comments" ADD CONSTRAINT "work_comments_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_comments" ADD CONSTRAINT "work_comments_work_unit_fk" FOREIGN KEY ("organization_id","work_unit_id") REFERENCES "work"."work_units"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_comments" ADD CONSTRAINT "work_comments_author_fk" FOREIGN KEY ("organization_id","author_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "work_comments_work_idx" ON "work"."work_comments" USING btree ("organization_id","work_unit_id","created_at","id");
--> statement-breakpoint
CREATE INDEX "work_comments_age_idx" ON "work"."work_comments" USING btree ("organization_id","created_at","id");
--> statement-breakpoint

ALTER TABLE work.work_comments ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.work_comments FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON work.work_comments TO ensemus_app;
--> statement-breakpoint
-- Who wrote it, where and when never change.
GRANT UPDATE (body, mentioned_membership_ids, version, edited_at) ON work.work_comments TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.work_comments TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
-- The same reader as the work itself, decided afresh on every read, so losing the work loses these.
CREATE POLICY comment_work_material_read ON work.work_comments AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (work.material_reader(work_unit_id));
--> statement-breakpoint
CREATE POLICY comment_own_birth ON work.work_comments AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.current_actor_type() = 'user' AND author_membership_id = app.current_membership_id()
    AND work.material_reader(work_unit_id));
--> statement-breakpoint
CREATE POLICY comment_own_change ON work.work_comments AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.current_actor_type() = 'user' AND author_membership_id = app.current_membership_id())
  WITH CHECK (app.current_actor_type() = 'user' AND author_membership_id = app.current_membership_id());
--> statement-breakpoint
-- A person removes their own words. Retention and a restore are the platform worker's, by its login.
CREATE POLICY comment_own_delete ON work.work_comments AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING ((app.current_actor_type() = 'user' AND author_membership_id = app.current_membership_id())
    OR (session_user = 'ensemus_worker' AND current_user = session_user AND knowledge.is_service_actor()));
--> statement-breakpoint
CREATE POLICY agent_none ON work.work_comments AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- A hold on the work, its project, its client or the whole company keeps what was said as it was said, so
-- an edit is refused as firmly as a deletion. A deletion recorded before the hold is a past fact, so a
-- restore can still put it back (0501). The eraser has its own, stricter check in its policy.
CREATE FUNCTION work.refuse_held_comment() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  decided_at timestamptz := now();
  project uuid;
BEGIN
  IF TG_RELID <> 'work.work_comments'::regclass OR TG_OP NOT IN ('UPDATE','DELETE') THEN
    RAISE EXCEPTION 'COMMENT_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF current_user = 'ensemus_eraser' THEN RETURN OLD; END IF;
  IF TG_OP = 'DELETE' THEN
    SELECT t.created_at INTO decided_at FROM platform.tombstones t
     WHERE t.organization_id = OLD.organization_id AND t.target_type = 'work_comment' AND t.target_id = OLD.id;
    -- The tombstone is what keeps a deletion deleted, so nothing is removed without one.
    IF NOT FOUND THEN RAISE EXCEPTION 'COMMENT_TOMBSTONE_REQUIRED' USING ERRCODE = '42501'; END IF;
  END IF;
  SELECT w.project_id INTO project FROM work.work_units w
   WHERE w.organization_id = OLD.organization_id AND w.id = OLD.work_unit_id;
  IF lifecycle.target_is_held(OLD.organization_id, 'work_unit', OLD.work_unit_id, decided_at)
    OR (project IS NOT NULL AND lifecycle.target_is_held(OLD.organization_id, 'project', project, decided_at)) THEN
    RAISE EXCEPTION 'LEGAL_HOLD_ACTIVE' USING ERRCODE = 'EN804'; END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.refuse_held_comment() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER work_comments_00_refuse_held BEFORE UPDATE OR DELETE ON work.work_comments
  FOR EACH ROW EXECUTE FUNCTION work.refuse_held_comment();
--> statement-breakpoint

-- An imported comment is history, read-only, like every other record of what people did elsewhere.
ALTER TABLE sovereign.imported_records DROP CONSTRAINT imported_records_type_check;
--> statement-breakpoint
ALTER TABLE sovereign.imported_records ADD CONSTRAINT imported_records_type_check CHECK (
  record_type in ('approval','approval_decision','work_transition','work_comment','external_action',
    'external_action_receipt','audit_event'));
--> statement-breakpoint

-- === Tenant content: the eraser reaches it (0501), the counts-only erasure projection knows it and fences
-- its birth while a company is being erased (0518, 0773, 0781), and restore admission covers that (0422).
DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'COMMENT_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON work.work_comments TO ensemus_eraser;
  CREATE POLICY eraser_delete ON work.work_comments TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''work.work_comments''') <> 0 THEN
    RAISE EXCEPTION 'COMMENT_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor, '''work.work_comments'',' || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  IF NOT has_table_privilege('ensemus_eraser', 'work.work_comments', 'DELETE')
    OR has_column_privilege('ensemus_eraser', 'work.work_comments', 'body', 'SELECT')
    OR has_table_privilege('public', 'work.work_comments', 'SELECT,INSERT,UPDATE,DELETE')
    OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'work.work_comments'::regclass
      AND relrowsecurity AND relforcerowsecurity)
    OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'work.work_comments'::regclass
      AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
    RAISE EXCEPTION 'COMMENT_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
