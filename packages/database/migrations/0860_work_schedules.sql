-- FLAGGED FOR HUMAN SECURITY REVIEW
-- PROPOSED SECURITY SQL (ADR-040, ADR-024 D4, ADR-032 D5/D7, ADR-039 D2). Not yet reviewed by a person.
-- Work that repeats. A schedule belongs to one person and acts only as that person.
--
-- Who does what:
--   a person        saves their own, and may pause, resume or end it. Owners and admins may pause or end
--                   anyone's, except one for restricted work, which they cannot see.
--   ensemus_worker  moves one on to its next date, or pauses it, and records each occurrence.
--   ensemus_agent   nothing at all.
-- What a schedule will make is fixed at birth, so nobody can have work made in another person's name.
CREATE TABLE "work"."work_schedules" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"title" text NOT NULL,
	"objective" text,
	"project_id" uuid,
	"classification" text NOT NULL,
	"completion_criteria" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"due_in_days" integer,
	"rule" jsonb NOT NULL,
	"next_due_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"stop_code" text,
	"version" bigint DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "work_schedules_organization_id_id_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "work_schedules_title_check" CHECK (char_length("work"."work_schedules"."title") between 1 and 300),
	CONSTRAINT "work_schedules_objective_check" CHECK (char_length("work"."work_schedules"."objective") <= 10000),
	CONSTRAINT "work_schedules_classification_check" CHECK ("work"."work_schedules"."classification" in ('public','internal','confidential','restricted')),
	CONSTRAINT "work_schedules_status_check" CHECK ("work"."work_schedules"."status" in ('active','paused','ended')),
	CONSTRAINT "work_schedules_stop_code_check" CHECK ("work"."work_schedules"."stop_code" is null or ("work"."work_schedules"."status" = 'paused' and "work"."work_schedules"."stop_code" ~ '^[A-Z_]{1,64}$')),
	CONSTRAINT "work_schedules_due_in_days_check" CHECK ("work"."work_schedules"."due_in_days" between 0 and 365),
	CONSTRAINT "work_schedules_version_check" CHECK ("work"."work_schedules"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "work"."work_schedule_occurrences" (
	"organization_id" uuid NOT NULL,
	"schedule_id" uuid NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"outcome" text NOT NULL,
	"work_unit_id" uuid,
	"stop_code" text,
	"missed" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "work_schedule_occurrences_pk" PRIMARY KEY("organization_id","schedule_id","due_at"),
	CONSTRAINT "work_schedule_occurrences_outcome_check" CHECK (("work"."work_schedule_occurrences"."outcome" = 'created' and "work"."work_schedule_occurrences"."work_unit_id" is not null and "work"."work_schedule_occurrences"."stop_code" is null) or ("work"."work_schedule_occurrences"."outcome" = 'skipped' and "work"."work_schedule_occurrences"."work_unit_id" is null and "work"."work_schedule_occurrences"."stop_code" is not null)),
	CONSTRAINT "work_schedule_occurrences_missed_check" CHECK ("work"."work_schedule_occurrences"."missed" >= 0)
);
--> statement-breakpoint
ALTER TABLE "work"."work_schedules" ADD CONSTRAINT "work_schedules_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_schedules" ADD CONSTRAINT "work_schedules_person_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_schedules" ADD CONSTRAINT "work_schedules_project_fk" FOREIGN KEY ("organization_id","project_id") REFERENCES "work"."projects"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_schedule_occurrences" ADD CONSTRAINT "work_schedule_occurrences_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_schedule_occurrences" ADD CONSTRAINT "work_schedule_occurrences_schedule_fk" FOREIGN KEY ("organization_id","schedule_id") REFERENCES "work"."work_schedules"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."work_schedule_occurrences" ADD CONSTRAINT "work_schedule_occurrences_work_fk" FOREIGN KEY ("organization_id","work_unit_id") REFERENCES "work"."work_units"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "work_schedules_due_idx" ON "work"."work_schedules" USING btree ("organization_id","next_due_at","id") WHERE "work"."work_schedules"."status" = 'active';
--> statement-breakpoint
CREATE INDEX "work_schedules_person_idx" ON "work"."work_schedules" USING btree ("organization_id","created_by_membership_id","created_at","id");
--> statement-breakpoint

ALTER TABLE work.work_schedules ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.work_schedules FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.work_schedule_occurrences ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.work_schedule_occurrences FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT ON work.work_schedules TO ensemus_app;
--> statement-breakpoint
-- Nothing a schedule will make is here, and neither is whose it is.
GRANT UPDATE (next_due_at, status, stop_code, version, updated_at) ON work.work_schedules TO ensemus_app;
--> statement-breakpoint
GRANT SELECT ON work.work_schedule_occurrences TO ensemus_app;
--> statement-breakpoint
GRANT INSERT ON work.work_schedule_occurrences TO ensemus_worker;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.work_schedules TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.work_schedule_occurrences TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint

-- Who may see one. Its own person always may, or they could not stop it after losing the project.
-- Takes the row's own columns, so it can be asked inside that row's policy. Reads nothing of the schedule.
CREATE FUNCTION work.schedule_visible(p_person uuid, p_classification text, p_project uuid) RETURNS boolean
  LANGUAGE plpgsql STABLE SET search_path = pg_catalog AS $$
DECLARE reader_role text;
BEGIN
  IF session_user = 'ensemus_worker' AND current_user = session_user THEN
    RETURN knowledge.is_service_actor()
      OR (app.current_actor_type() = 'delegated' AND p_person = app.current_membership_id());
  END IF;
  IF NOT app.is_web_login() OR app.current_actor_type() IS DISTINCT FROM 'user' THEN RETURN false; END IF;
  SELECT m.role INTO reader_role FROM org.memberships m
   WHERE m.organization_id = app.current_organization_id() AND m.id = app.current_membership_id()
     AND m.user_id = app.current_user_id() AND m.status = 'active';
  IF NOT FOUND THEN RETURN false; END IF;
  IF p_person = app.current_membership_id() THEN RETURN true; END IF;
  RETURN reader_role IN ('owner','admin') AND p_classification <> 'restricted'
    AND (p_project IS NULL
      OR coalesce(knowledge.structured_record_readable('project', p_project, app.current_membership_id()), false));
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.schedule_visible(uuid, text, uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.schedule_visible(uuid, text, uuid) TO ensemus_app;
--> statement-breakpoint
CREATE POLICY schedule_read ON work.work_schedules AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (work.schedule_visible(created_by_membership_id, classification, project_id));
--> statement-breakpoint
CREATE POLICY schedule_own_birth ON work.work_schedules AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_web_login() AND app.current_actor_type() = 'user'
    AND created_by_membership_id = app.current_membership_id()
    AND status = 'active' AND stop_code IS NULL AND version = 1);
--> statement-breakpoint
CREATE POLICY schedule_change ON work.work_schedules AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (work.schedule_visible(created_by_membership_id, classification, project_id))
  WITH CHECK (work.schedule_visible(created_by_membership_id, classification, project_id));
--> statement-breakpoint
-- An occurrence is seen with its schedule: this reads the schedule under the reader's own rules.
CREATE POLICY occurrence_read ON work.work_schedule_occurrences AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (EXISTS (SELECT 1 FROM work.work_schedules s
    WHERE s.organization_id = work_schedule_occurrences.organization_id
      AND s.id = work_schedule_occurrences.schedule_id));
--> statement-breakpoint
CREATE POLICY occurrence_birth ON work.work_schedule_occurrences AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (session_user = 'ensemus_worker' AND current_user = session_user
    AND EXISTS (SELECT 1 FROM work.work_schedules s
      WHERE s.organization_id = work_schedule_occurrences.organization_id
        AND s.id = work_schedule_occurrences.schedule_id
        AND (app.current_actor_type() = 'delegated' OR work_schedule_occurrences.outcome = 'skipped')));
--> statement-breakpoint
CREATE POLICY agent_none ON work.work_schedules AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE POLICY agent_none ON work.work_schedule_occurrences AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

-- What each party may change. The grants above already keep the content fixed; this keeps the moves honest.
CREATE FUNCTION work.guard_schedule_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.work_schedules'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'SCHEDULE_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF to_jsonb(NEW) - ARRAY['next_due_at','status','stop_code','version','updated_at']
     IS DISTINCT FROM to_jsonb(OLD) - ARRAY['next_due_at','status','stop_code','version','updated_at'] THEN
    RAISE EXCEPTION 'SCHEDULE_CONTENT_FIXED' USING ERRCODE = '42501'; END IF;
  IF NEW.version <> OLD.version + 1 OR OLD.status = 'ended' THEN
    RAISE EXCEPTION 'SCHEDULE_VERSION_INVALID' USING ERRCODE = '42501'; END IF;
  IF session_user = 'ensemus_worker' THEN
    -- Forward to a later date while active, or paused with a reason. Never started again, never ended.
    IF OLD.status <> 'active' OR NEW.status NOT IN ('active','paused') OR NEW.next_due_at < OLD.next_due_at
      OR (NEW.status = 'active' AND NEW.next_due_at = OLD.next_due_at)
      OR (NEW.status = 'paused' AND NEW.stop_code IS NULL) THEN
      RAISE EXCEPTION 'SCHEDULE_WORKER_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
  ELSIF NEW.status = 'active' THEN
    IF OLD.status <> 'paused' OR OLD.created_by_membership_id IS DISTINCT FROM app.current_membership_id()
      OR NEW.next_due_at <= now() THEN
      RAISE EXCEPTION 'SCHEDULE_RESUME_INVALID' USING ERRCODE = '42501'; END IF;
  ELSIF NEW.next_due_at <> OLD.next_due_at OR NEW.stop_code IS NOT NULL OR NEW.status = OLD.status THEN
    RAISE EXCEPTION 'SCHEDULE_STOP_INVALID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_schedule_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER work_schedules_00_guard_change BEFORE UPDATE ON work.work_schedules
  FOR EACH ROW EXECUTE FUNCTION work.guard_schedule_change();
--> statement-breakpoint

-- === Tenant content: the eraser, the counts-only erasure projection and restore admission, as 0820 did.
DO $migration$
DECLARE
  definition text;
  count_anchor constant text := '''work.work_units''';
  added text;
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> current_user
    OR EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'SCHEDULE_ERASURE_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  GRANT SELECT (organization_id), DELETE ON work.work_schedules, work.work_schedule_occurrences TO ensemus_eraser;
  CREATE POLICY eraser_delete ON work.work_schedules TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));
  CREATE POLICY eraser_delete ON work.work_schedule_occurrences TO ensemus_eraser
    USING (organization_id = app.current_organization_id() AND lifecycle.erasure_open(organization_id));

  definition := pg_get_functiondef('lifecycle.install_erasure_count_projection()'::regprocedure);
  IF (length(definition) - length(replace(definition, count_anchor, ''))) / length(count_anchor) <> 1
    OR strpos(definition, '''work.work_schedule') <> 0 THEN
    RAISE EXCEPTION 'SCHEDULE_ERASURE_INVENTORY_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, count_anchor,
    '''work.work_schedule_occurrences'',''work.work_schedules'',' || count_anchor);
  PERFORM lifecycle.install_erasure_count_projection();
  PERFORM identity.extend_auth_restore_admission();

  FOREACH added IN ARRAY ARRAY['work.work_schedules','work.work_schedule_occurrences'] LOOP
    IF NOT has_table_privilege('ensemus_eraser', added, 'DELETE')
      OR has_table_privilege('public', added, 'SELECT,INSERT,UPDATE,DELETE')
      OR has_table_privilege('ensemus_app', added, 'DELETE')
      OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = added::regclass
        AND relrowsecurity AND relforcerowsecurity)
      OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = added::regclass
        AND tgname = 'lifecycle_erasure_birth_fence' AND NOT tgisinternal) THEN
      RAISE EXCEPTION 'SCHEDULE_ERASURE_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
  END LOOP;
  IF has_column_privilege('ensemus_eraser', 'work.work_schedules', 'title', 'SELECT')
    OR has_column_privilege('ensemus_app', 'work.work_schedules', 'title', 'UPDATE')
    OR has_column_privilege('ensemus_app', 'work.work_schedules', 'created_by_membership_id', 'UPDATE')
    OR has_table_privilege('ensemus_app', 'work.work_schedule_occurrences', 'INSERT') THEN
    RAISE EXCEPTION 'SCHEDULE_AUTHORITY_POSTCONDITION' USING ERRCODE = 'EN850'; END IF;
END $migration$;
