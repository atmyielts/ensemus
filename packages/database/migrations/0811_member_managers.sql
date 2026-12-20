-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Who someone reports to. One manager each, in the same organization, and never a loop. It is a name on a
-- chart and a way to find who approves a process step (0812). It gives nobody access to anything.
ALTER TABLE org.memberships ADD COLUMN manager_membership_id uuid;
ALTER TABLE org.memberships ADD CONSTRAINT memberships_manager_tenant_fk
  FOREIGN KEY (organization_id,manager_membership_id) REFERENCES org.memberships(organization_id,id);
ALTER TABLE org.memberships ADD CONSTRAINT memberships_manager_not_self CHECK (manager_membership_id<>id);
CREATE INDEX memberships_manager_idx ON org.memberships (organization_id,manager_membership_id)
  WHERE manager_membership_id IS NOT NULL;
GRANT UPDATE (manager_membership_id) ON org.memberships TO ensemus_app;
--> statement-breakpoint
-- The same authority as changing a role (0404): a person who manages members, with a recent second factor
-- where the organization asks for one. Only an owner can change who an owner reports to. The advisory lock
-- is the one every membership change takes, so two changes cannot make a loop between them.
CREATE FUNCTION org.guard_member_manager() RETURNS trigger
  LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE looped boolean;
BEGIN
  IF TG_RELID<>'org.memberships'::regclass OR TG_OP NOT IN ('INSERT','UPDATE') THEN
    RAISE EXCEPTION 'INTERACTIVE_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  IF TG_OP='INSERT' THEN
    IF NEW.manager_membership_id IS NULL THEN RETURN NEW;END IF;
  ELSIF NEW.manager_membership_id IS NOT DISTINCT FROM OLD.manager_membership_id THEN RETURN NEW;END IF;
  IF NEW.organization_id IS DISTINCT FROM app.current_organization_id() THEN
    RAISE EXCEPTION 'INTERACTIVE_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('member_changes:'||NEW.organization_id::text,0));
  IF NOT app.interactive_privilege_allowed('member.manage') THEN
    RAISE EXCEPTION 'MFA_REQUIRED' USING ERRCODE='EN405';END IF;
  IF NEW.role='owner' AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id
    AND m.id=app.current_membership_id() AND m.user_id=app.current_user_id() AND m.role='owner' AND m.status='active') THEN
    RAISE EXCEPTION 'MEMBER_OWNER_AUTHORITY_REQUIRED' USING ERRCODE='42501';END IF;
  IF NEW.manager_membership_id IS NULL THEN RETURN NEW;END IF;
  IF NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id
    AND m.id=NEW.manager_membership_id AND m.status='active') THEN
    RAISE EXCEPTION 'MANAGER_NOT_ACTIVE' USING ERRCODE='42501';END IF;
  WITH RECURSIVE above(id) AS (
    SELECT NEW.manager_membership_id
    UNION
    SELECT m.manager_membership_id FROM org.memberships m JOIN above a ON m.id=a.id
      WHERE m.organization_id=NEW.organization_id AND m.manager_membership_id IS NOT NULL
  ) SELECT EXISTS(SELECT 1 FROM above WHERE id=NEW.id) INTO looped;
  IF looped THEN RAISE EXCEPTION 'MANAGER_CYCLE' USING ERRCODE='EN811';END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION org.guard_member_manager() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER memberships_manager_guard BEFORE INSERT OR UPDATE OF manager_membership_id ON org.memberships
  FOR EACH ROW EXECUTE FUNCTION org.guard_member_manager();
