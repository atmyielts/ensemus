-- FLAGGED FOR HUMAN SECURITY REVIEW
-- A client and a project can be put away and brought back, a client can change hands, and a project gets
-- a version, so a stale form cannot undo someone else's change.
--
-- Nothing here opens a client to anyone. Who may read one is still 0209's and 0211's policy, unchanged.
-- Putting one away is a date, not a deletion: its history stays readable to whoever could read it.
ALTER TABLE work.clients ADD COLUMN archived_at timestamptz;
ALTER TABLE work.projects ADD COLUMN archived_at timestamptz;
ALTER TABLE work.projects ADD COLUMN version integer NOT NULL DEFAULT 1;
ALTER TABLE work.projects ADD CONSTRAINT projects_version_positive CHECK (version>0);
GRANT UPDATE (archived_at, owner_membership_id) ON work.clients TO ensemus_app;
GRANT UPDATE (archived_at, version) ON work.projects TO ensemus_app;
--> statement-breakpoint
-- 0209 asked that the changed row belong to the person changing it, which a policy can only ask of the new
-- row, so nobody could ever hand a client over. The same rule now lives in a trigger, which sees both rows,
-- and is asked of the old one. It is stricter in every other way: it also fixes the client's identity, and
-- it runs for every role but the service context 0209 already allowed.
--
-- The one addition: a client whose owner is gone, was disabled, or was never known (0209 left those null)
-- could not be changed by anyone, for ever. An organization owner or admin who can ALREADY see it may give
-- it a new owner, and may change nothing else in the same statement. Row security still hides the row from
-- anyone who cannot see it, so this is no way into a restricted client.
CREATE FUNCTION work.guard_client_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE actor org.memberships%ROWTYPE;
BEGIN
  IF TG_WHEN<>'BEFORE' OR TG_LEVEL<>'ROW' OR TG_OP<>'UPDATE' OR TG_RELID<>'work.clients'::regclass THEN
    RAISE EXCEPTION 'CLIENT_GUARD_INVALID' USING ERRCODE='42501';
  END IF;
  IF (NEW.organization_id,NEW.id,NEW.created_at) IS DISTINCT FROM (OLD.organization_id,OLD.id,OLD.created_at) THEN
    RAISE EXCEPTION 'CLIENT_IDENTITY_FIXED' USING ERRCODE='42501';
  END IF;
  IF knowledge.is_service_actor() THEN RETURN NEW; END IF;
  IF app.current_actor_type() IS DISTINCT FROM 'user' THEN
    RAISE EXCEPTION 'CLIENT_OWNER_REQUIRED' USING ERRCODE='42501';
  END IF;
  SELECT m.* INTO actor FROM org.memberships m WHERE m.organization_id=OLD.organization_id
    AND m.id=app.current_membership_id() AND m.status='active' FOR SHARE;
  IF actor.id IS NULL THEN RAISE EXCEPTION 'CLIENT_OWNER_REQUIRED' USING ERRCODE='42501'; END IF;
  IF NEW.owner_membership_id IS DISTINCT FROM OLD.owner_membership_id THEN
    PERFORM 1 FROM org.memberships m WHERE m.organization_id=OLD.organization_id
      AND m.id=NEW.owner_membership_id AND m.status='active' FOR SHARE;
    IF NOT FOUND THEN RAISE EXCEPTION 'CLIENT_OWNER_INACTIVE' USING ERRCODE='42501'; END IF;
  END IF;
  IF OLD.owner_membership_id IS NOT DISTINCT FROM actor.id THEN RETURN NEW; END IF;
  IF actor.role IN ('owner','admin')
    AND NEW.owner_membership_id IS DISTINCT FROM OLD.owner_membership_id
    AND (to_jsonb(NEW)-ARRAY['owner_membership_id','access_version'])
      =(to_jsonb(OLD)-ARRAY['owner_membership_id','access_version'])
    AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=OLD.organization_id
      AND m.id=OLD.owner_membership_id AND m.status='active') THEN RETURN NEW;
  END IF;
  RAISE EXCEPTION 'CLIENT_OWNER_REQUIRED' USING ERRCODE='42501';
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_client_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER clients_guard_change BEFORE UPDATE ON work.clients
  FOR EACH ROW EXECUTE FUNCTION work.guard_client_change();
--> statement-breakpoint
-- The owner's rule moved to the trigger above. Being an active person in the tenant is still asked here.
-- PostgreSQL also asks 0211's SELECT policy of the new row, so nobody can write themselves out of sight.
ALTER POLICY client_owner_change ON work.clients
  WITH CHECK (knowledge.is_service_actor() OR (app.current_actor_type()='user'
    AND EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=clients.organization_id
      AND m.id=app.current_membership_id() AND m.status='active')));
--> statement-breakpoint
-- Renaming a project or putting it away is a person's decision, as reparenting one already is (0209).
CREATE FUNCTION work.guard_project_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
  IF TG_WHEN<>'BEFORE' OR TG_LEVEL<>'ROW' OR TG_OP<>'UPDATE' OR TG_RELID<>'work.projects'::regclass THEN
    RAISE EXCEPTION 'PROJECT_GUARD_INVALID' USING ERRCODE='42501';
  END IF;
  IF (NEW.organization_id,NEW.id,NEW.created_at) IS DISTINCT FROM (OLD.organization_id,OLD.id,OLD.created_at) THEN
    RAISE EXCEPTION 'PROJECT_IDENTITY_FIXED' USING ERRCODE='42501';
  END IF;
  IF (NEW.name,NEW.archived_at,NEW.version) IS NOT DISTINCT FROM (OLD.name,OLD.archived_at,OLD.version)
    OR knowledge.is_service_actor() THEN RETURN NEW; END IF;
  IF app.current_actor_type() IS DISTINCT FROM 'user' OR NOT EXISTS(SELECT 1 FROM org.memberships m
    WHERE m.organization_id=OLD.organization_id AND m.id=app.current_membership_id() AND m.status='active') THEN
    RAISE EXCEPTION 'PROJECT_PERSON_REQUIRED' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_project_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER projects_guard_change BEFORE UPDATE ON work.projects
  FOR EACH ROW EXECUTE FUNCTION work.guard_project_change();
