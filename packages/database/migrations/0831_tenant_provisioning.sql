-- FLAGGED FOR HUMAN SECURITY REVIEW
-- REVIEWED SECURITY SQL (ADR-032 D3). Human review remains pending.
-- Opening a customer's workspace from the operator's command line. Until now the command always refused,
-- because nothing could create an owner who had not signed in to create the workspace themselves.
--
-- Who may do what:
--   ensemus_operator   asks for a grant, for one person who already has an account, and nothing else. It
--                      learns three IDs and one secret. It cannot write an organization or a membership.
--   ensemus_app        spends that grant in the transaction that creates the empty organization. Without
--                      one it can still create an owner only as it always could: the signed-in person, for
--                      themselves. It cannot make, read or reuse a grant.
--   the person         signs in as themselves and brings the invitation's secret. Only then is their
--                      membership active.
-- Both records go in billing.operator_actions, 0500's append-only list of what an operator did, so there is
-- no new table. They hold digests and the operator's own reference: no organization, person or address.
--   tenant.requested     grant:<digest of the three IDs and the secret>:<digest of the key>:<of the request>
--   tenant.provisioned   request:<digest of the key>

-- Only the functions below set this marker, to the one record each is about to read.
CREATE POLICY provisioning_read ON billing.operator_actions FOR SELECT TO ensemus_migrator
  USING (action IN ('tenant.requested', 'tenant.provisioned')
    AND length(current_setting('operations.provisioning_record', true)) >= 70
    AND starts_with(target_ref, current_setting('operations.provisioning_record', true)));
--> statement-breakpoint
CREATE POLICY provisioning_write ON billing.operator_actions FOR INSERT TO ensemus_migrator
  WITH CHECK (action IN ('tenant.requested', 'tenant.provisioned'));
--> statement-breakpoint

CREATE FUNCTION operations.tenant_grant_digest(p_org uuid, p_membership uuid, p_user uuid, p_capability text) RETURNS text
  LANGUAGE sql STABLE SET search_path = pg_catalog
  AS $$ SELECT encode(sha256(convert_to(concat_ws(':', p_org, p_membership, p_user, p_capability), 'UTF8')), 'hex') $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.tenant_grant_digest(uuid, uuid, uuid, text) FROM PUBLIC;
--> statement-breakpoint

-- Whether this request already opened a workspace. The lock makes two runs of one request take turns.
CREATE FUNCTION operations.tenant_request_used(p_request_key_sha256 text) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous text := current_setting('operations.provisioning_record', true);
  used boolean;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('ensemus:tenant-request:' || p_request_key_sha256, 0));
  PERFORM set_config('operations.provisioning_record', 'request:' || p_request_key_sha256, true);
  SELECT EXISTS (SELECT 1 FROM billing.operator_actions a WHERE a.action = 'tenant.provisioned'
    AND a.target_ref = 'request:' || p_request_key_sha256) INTO used;
  PERFORM set_config('operations.provisioning_record', coalesce(previous, ''), true);
  RETURN used;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.tenant_request_used(text) FROM PUBLIC;
--> statement-breakpoint

-- The operator's half. The grant below is what says who may ask: that one role, which cannot log in until
-- an operator allows it, and which no other role is a member of. It answers nothing for an address with no
-- account, so nothing is created for one. A request that already opened a workspace refuses. One that
-- stopped in between may be asked for again: its unspent grant is for IDs nobody used, and it runs out.
CREATE FUNCTION operations.prepare_tenant(p_email text, p_operator_ref text, p_request_key_sha256 text, p_request_sha256 text)
  RETURNS TABLE (owner_user_id uuid, organization_id uuid, owner_membership_id uuid, capability text)
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  person uuid;
  org_id uuid := gen_random_uuid();
  member_id uuid := gen_random_uuid();
  secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
BEGIN
  IF p_email IS NULL OR length(p_email) > 254 OR length(btrim(coalesce(p_operator_ref, ''))) NOT BETWEEN 1 AND 200
    OR coalesce(p_request_key_sha256, '') !~ '^[0-9a-f]{64}$' OR coalesce(p_request_sha256, '') !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'TENANT_REQUEST_INVALID' USING ERRCODE = '22023'; END IF;
  PERFORM app.assert_restore_admitted();
  IF operations.tenant_request_used(p_request_key_sha256) THEN
    RAISE EXCEPTION 'TENANT_REQUEST_ALREADY_USED' USING ERRCODE = '23505'; END IF;
  SELECT u.id INTO person FROM identity.users u WHERE lower(u.email) = lower(btrim(p_email));
  IF person IS NULL THEN RETURN; END IF;
  INSERT INTO billing.operator_actions (action, target_ref, operator_ref)
    VALUES ('tenant.requested', 'grant:' || operations.tenant_grant_digest(org_id, member_id, person, secret)
      || ':' || p_request_key_sha256 || ':' || p_request_sha256, p_operator_ref);
  RETURN QUERY SELECT person, org_id, member_id, secret;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.prepare_tenant(text, text, text, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION operations.prepare_tenant(text, text, text, text) TO ensemus_operator;
--> statement-breakpoint

-- Whether the caller holds a grant, at most ten minutes old, for exactly these three IDs. The caller has
-- to bring its secret, so asking about an organization learns nothing. An organization's ID can be created
-- once, so a grant can be spent once.
CREATE FUNCTION operations.tenant_grant_open(p_org uuid, p_membership uuid, p_user uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous text := current_setting('operations.provisioning_record', true);
  secret text := nullif(current_setting('app.tenant_provisioning_capability', true), '');
  wanted text;
  valid boolean;
BEGIN
  IF NOT app.is_web_login() OR secret IS NULL OR p_org IS NULL OR p_membership IS NULL OR p_user IS NULL THEN
    RETURN false; END IF;
  wanted := 'grant:' || operations.tenant_grant_digest(p_org, p_membership, p_user, secret) || ':';
  PERFORM set_config('operations.provisioning_record', wanted, true);
  SELECT EXISTS (SELECT 1 FROM billing.operator_actions a WHERE a.action = 'tenant.requested'
    AND starts_with(a.target_ref, wanted)
    AND a.occurred_at > clock_timestamp() - interval '10 minutes') INTO valid;
  PERFORM set_config('operations.provisioning_record', coalesce(previous, ''), true);
  RETURN valid;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.tenant_grant_open(uuid, uuid, uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION operations.tenant_grant_open(uuid, uuid, uuid) TO ensemus_app;
--> statement-breakpoint

-- An owner's invitation exists only here. The application may read and email it, and may never write one:
-- an administrator who could invite an owner would be able to make one.
ALTER TABLE org.invitations DROP CONSTRAINT invitations_role_check;
--> statement-breakpoint
ALTER TABLE org.invitations ADD CONSTRAINT invitations_role_check CHECK (role IN ('owner','admin','member'));
--> statement-breakpoint
CREATE FUNCTION org.guard_owner_invitation() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF current_user <> 'ensemus_migrator' AND (NEW.role = 'owner' OR (TG_OP = 'UPDATE' AND OLD.role = 'owner')) THEN
    RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION org.guard_owner_invitation() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER invitations_owner_only BEFORE INSERT OR UPDATE ON org.invitations
  FOR EACH ROW EXECUTE FUNCTION org.guard_owner_invitation();
--> statement-breakpoint

-- What the two functions below may touch in the organization's own tables: the one membership and the one
-- invitation named by a marker that only they set, and never to any other role or state.
CREATE POLICY owner_bootstrap_member_read ON org.memberships FOR SELECT TO ensemus_migrator
  USING (id::text = current_setting('operations.owner_membership', true));
--> statement-breakpoint
CREATE POLICY owner_bootstrap_member_activate ON org.memberships FOR UPDATE TO ensemus_migrator
  USING (id::text = current_setting('operations.owner_membership', true) AND role = 'owner' AND status = 'invited')
  WITH CHECK (id::text = current_setting('operations.owner_membership', true) AND role = 'owner' AND status = 'active');
--> statement-breakpoint
CREATE POLICY owner_bootstrap_invitation_create ON org.invitations FOR INSERT TO ensemus_migrator
  WITH CHECK (role = 'owner' AND invited_by_membership_id::text = current_setting('operations.owner_membership', true)
    AND accepted_at IS NULL AND revoked_at IS NULL);
--> statement-breakpoint
CREATE POLICY owner_bootstrap_invitation_read ON org.invitations FOR SELECT TO ensemus_migrator
  USING (role = 'owner' AND token_hash = current_setting('operations.owner_invitation', true));
--> statement-breakpoint
CREATE POLICY owner_bootstrap_invitation_accept ON org.invitations FOR UPDATE TO ensemus_migrator
  USING (role = 'owner' AND token_hash = current_setting('operations.owner_invitation', true) AND accepted_at IS NULL)
  WITH CHECK (role = 'owner' AND token_hash = current_setting('operations.owner_invitation', true));
--> statement-breakpoint

-- Spends the grant and writes the one invitation, in the transaction that created the organization and the
-- invited owner. The database keeps the link's digest, and nothing the link could be worked back from.
CREATE FUNCTION operations.issue_owner_invitation(p_org uuid, p_membership uuid, p_user uuid, p_capability text,
  p_request_key_sha256 text, p_request_sha256 text, p_invitation uuid, p_token_sha256 text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous_record text := current_setting('operations.provisioning_record', true);
  previous_member text := current_setting('operations.owner_membership', true);
  wanted text;
  reference text;
  address text;
BEGIN
  IF NOT app.is_web_login() OR p_org IS DISTINCT FROM app.current_organization_id() OR p_membership IS NULL
    OR p_user IS NULL OR p_invitation IS NULL OR coalesce(p_capability, '') = ''
    OR coalesce(p_request_key_sha256, '') !~ '^[0-9a-f]{64}$' OR coalesce(p_request_sha256, '') !~ '^[0-9a-f]{64}$'
    OR coalesce(p_token_sha256, '') !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  PERFORM app.assert_restore_admitted();
  IF operations.tenant_request_used(p_request_key_sha256) THEN
    RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  wanted := 'grant:' || operations.tenant_grant_digest(p_org, p_membership, p_user, p_capability)
    || ':' || p_request_key_sha256 || ':' || p_request_sha256;
  PERFORM set_config('operations.provisioning_record', wanted, true),
    set_config('operations.owner_membership', p_membership::text, true);
  SELECT a.operator_ref INTO reference FROM billing.operator_actions a WHERE a.action = 'tenant.requested'
    AND a.target_ref = wanted AND a.occurred_at > clock_timestamp() - interval '10 minutes';
  IF NOT FOUND THEN RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  PERFORM 1 FROM org.memberships m WHERE m.organization_id = p_org AND m.id = p_membership AND m.user_id = p_user
    AND m.role = 'owner' AND m.status = 'invited' AND m.xmin::text = (txid_current() % 4294967296)::text;
  IF NOT FOUND THEN RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  SELECT lower(u.email) INTO address FROM identity.users u WHERE u.id = p_user;
  IF address IS NULL THEN RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  INSERT INTO billing.operator_actions (action, target_ref, operator_ref)
    VALUES ('tenant.provisioned', 'request:' || p_request_key_sha256, reference);
  INSERT INTO org.invitations (organization_id, id, email, role, token_hash, invited_by_membership_id, expires_at)
    VALUES (p_org, p_invitation, address, 'owner', p_token_sha256, p_membership, now() + interval '7 days');
  PERFORM set_config('operations.provisioning_record', coalesce(previous_record, ''), true),
    set_config('operations.owner_membership', coalesce(previous_member, ''), true);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.issue_owner_invitation(uuid, uuid, uuid, text, text, text, uuid, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION operations.issue_owner_invitation(uuid, uuid, uuid, text, text, text, uuid, text) TO ensemus_app;
--> statement-breakpoint

-- The person's half, once. It needs the invitation's secret and the very account the operator named, signed
-- in. A wrong secret, another person, a spent or late invitation and a closed workspace all answer alike.
CREATE FUNCTION operations.accept_owner_invitation(p_token_sha256 text) RETURNS uuid
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous_token text := current_setting('operations.owner_invitation', true);
  previous_member text := current_setting('operations.owner_membership', true);
  invite org.invitations%ROWTYPE;
  accepted uuid;
BEGIN
  IF NOT app.is_web_login() OR app.current_user_id() IS NULL OR app.current_organization_id() IS NULL
    OR coalesce(p_token_sha256, '') !~ '^[0-9a-f]{64}$' THEN RETURN NULL; END IF;
  PERFORM app.assert_restore_admitted();
  PERFORM set_config('operations.owner_invitation', p_token_sha256, true);
  SELECT i.* INTO invite FROM org.invitations i WHERE i.organization_id = app.current_organization_id()
    AND i.token_hash = p_token_sha256 AND i.role = 'owner' AND i.accepted_at IS NULL AND i.revoked_at IS NULL
    AND i.expires_at > clock_timestamp() FOR UPDATE;
  IF FOUND AND EXISTS (SELECT 1 FROM org.organizations o WHERE o.id = invite.organization_id AND o.lifecycle = 'active') THEN
    PERFORM set_config('operations.owner_membership', invite.invited_by_membership_id::text, true);
    UPDATE org.memberships m SET status = 'active' WHERE m.organization_id = invite.organization_id
      AND m.id = invite.invited_by_membership_id AND m.user_id = app.current_user_id()
      AND m.role = 'owner' AND m.status = 'invited' RETURNING m.id INTO accepted;
    IF accepted IS NOT NULL THEN
      UPDATE org.invitations i SET accepted_at = clock_timestamp()
        WHERE i.organization_id = invite.organization_id AND i.id = invite.id;
    END IF;
  END IF;
  PERFORM set_config('operations.owner_invitation', coalesce(previous_token, ''), true),
    set_config('operations.owner_membership', coalesce(previous_member, ''), true);
  RETURN accepted;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('operations.owner_invitation', coalesce(previous_token, ''), true),
    set_config('operations.owner_membership', coalesce(previous_member, ''), true);
  RAISE;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.accept_owner_invitation(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION operations.accept_owner_invitation(text) TO ensemus_app;
--> statement-breakpoint

-- Two guards each gain one case. Each is its own installed text with one anchored addition, so 0700's
-- worker-login rewrite and every later change to it stay. A guard that no longer reads as expected stops
-- this migration.
DO $outer$
DECLARE
  definition text;
  anchor text;
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> 'ensemus_migrator' THEN
    RAISE EXCEPTION 'PROVISIONING_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;

  -- An owner who is only invited, in an organization this transaction is creating, beside a grant for
  -- exactly that organization, membership and person.
  definition := pg_get_functiondef('org.guard_membership_management()'::regprocedure);
  anchor := 'AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id) THEN RETURN NEW;END IF;';
  IF (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 THEN
    RAISE EXCEPTION 'MEMBERSHIP_GUARD_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, anchor, anchor || $add$
    -- 0831: the operator's command opens the same empty organization for a named person.
    IF NEW.role='owner' AND NEW.status='invited' AND NEW.user_id=app.current_user_id() THEN
      IF EXISTS(SELECT 1 FROM org.organizations o WHERE o.id=NEW.organization_id AND o.lifecycle='active'
          AND o.xmin::text=(txid_current()%4294967296)::text)
        AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id)
        AND operations.tenant_grant_open(NEW.organization_id,NEW.id,NEW.user_id) THEN RETURN NEW;END IF;
    END IF;$add$);

  -- Nobody in the new organization invited its first owner, so the command's own service queues that email.
  -- It is still queued only in the transaction that made the invitation, and only to the address it names.
  definition := pg_get_functiondef('platform.check_new_tenant_mail()'::regprocedure);
  anchor := 'app.current_actor_type() IS DISTINCT FROM ''user''';
  IF (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 THEN
    RAISE EXCEPTION 'MAIL_GUARD_CHANGED' USING ERRCODE = 'EN850'; END IF;
  definition := replace(definition, anchor, 'coalesce(app.current_actor_type(),'''') NOT IN (''user'',''service'')');
  anchor := 'SELECT i.email, i.invited_by_membership_id,';
  IF (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 THEN
    RAISE EXCEPTION 'MAIL_GUARD_CHANGED' USING ERRCODE = 'EN850'; END IF;
  definition := replace(definition, anchor, 'SELECT i.email, i.role, i.invited_by_membership_id,');
  anchor := 'OR invite.invited_by_membership_id IS DISTINCT FROM app.current_membership_id()';
  IF (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 THEN
    RAISE EXCEPTION 'MAIL_GUARD_CHANGED' USING ERRCODE = 'EN850'; END IF;
  EXECUTE replace(definition, anchor, $add$OR (CASE WHEN invite.role='owner' THEN app.current_actor_type()='service'
        ELSE app.current_actor_type()='user'
          AND invite.invited_by_membership_id IS NOT DISTINCT FROM app.current_membership_id() END) IS NOT TRUE$add$);
END $outer$;
--> statement-breakpoint
-- The mail worker words a first owner's invitation differently, because nobody in the workspace sent it.
GRANT SELECT (role) ON org.invitations TO ensemus_mailer;
