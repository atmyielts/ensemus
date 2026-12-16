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
-- The record of a grant holds digests and the operator's own reference: no organization, person or address.
CREATE TABLE operations.tenant_provisionings (
  request_key_sha256 text PRIMARY KEY CHECK (request_key_sha256 ~ '^[0-9a-f]{64}$'),
  request_sha256 text NOT NULL CHECK (request_sha256 ~ '^[0-9a-f]{64}$'),
  grant_sha256 text NOT NULL UNIQUE CHECK (grant_sha256 ~ '^[0-9a-f]{64}$'),
  operator_ref text NOT NULL CHECK (length(operator_ref) BETWEEN 1 AND 200),
  prepared_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz
);
--> statement-breakpoint
ALTER TABLE operations.tenant_provisionings ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE operations.tenant_provisionings FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- No role is granted this table. Only the functions below reach it, as its owner, for one named record.
CREATE POLICY provisioning_functions ON operations.tenant_provisionings TO ensemus_migrator
  USING (request_key_sha256 = current_setting('operations.provisioning_key', true)
    OR grant_sha256 = current_setting('operations.provisioning_grant', true))
  WITH CHECK (request_key_sha256 = current_setting('operations.provisioning_key', true));
--> statement-breakpoint

CREATE FUNCTION operations.tenant_grant_digest(p_org uuid, p_membership uuid, p_user uuid, p_capability text) RETURNS text
  LANGUAGE sql STABLE SET search_path = pg_catalog
  AS $$ SELECT encode(sha256(convert_to(concat_ws(':', p_org, p_membership, p_user, p_capability), 'UTF8')), 'hex') $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.tenant_grant_digest(uuid, uuid, uuid, text) FROM PUBLIC;
--> statement-breakpoint

-- The operator's half. The grant below is what says who may ask: that one role, which cannot log in until
-- an operator allows it, and which no other role is a member of. It answers nothing for an address with no account, so nothing is created for one.
-- A key that was already spent refuses. One that was not, because the command stopped in between, may be
-- asked for again with the same request, which replaces the unspent grant.
CREATE FUNCTION operations.prepare_tenant(p_email text, p_operator_ref text, p_request_key_sha256 text, p_request_sha256 text)
  RETURNS TABLE (owner_user_id uuid, organization_id uuid, owner_membership_id uuid, capability text)
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
#variable_conflict use_column
DECLARE
  previous text := current_setting('operations.provisioning_key', true);
  person uuid;
  saved record;
  org_id uuid := gen_random_uuid();
  member_id uuid := gen_random_uuid();
  secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
BEGIN
  IF p_email IS NULL OR length(p_email) > 254 OR btrim(coalesce(p_operator_ref, '')) = ''
    OR coalesce(p_request_key_sha256, '') !~ '^[0-9a-f]{64}$' OR coalesce(p_request_sha256, '') !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'TENANT_REQUEST_INVALID' USING ERRCODE = '22023'; END IF;
  PERFORM app.assert_restore_admitted();
  SELECT u.id INTO person FROM identity.users u WHERE lower(u.email) = lower(btrim(p_email));
  IF person IS NULL THEN RETURN; END IF;
  PERFORM set_config('operations.provisioning_key', p_request_key_sha256, true);
  BEGIN
    SELECT t.request_sha256, t.used_at INTO saved FROM operations.tenant_provisionings t
      WHERE t.request_key_sha256 = p_request_key_sha256 FOR UPDATE;
    IF FOUND AND (saved.used_at IS NOT NULL OR saved.request_sha256 <> p_request_sha256) THEN
      RAISE EXCEPTION 'TENANT_REQUEST_ALREADY_USED' USING ERRCODE = '23505'; END IF;
    INSERT INTO operations.tenant_provisionings AS t (request_key_sha256, request_sha256, grant_sha256, operator_ref)
      VALUES (p_request_key_sha256, p_request_sha256,
        operations.tenant_grant_digest(org_id, member_id, person, secret), p_operator_ref)
      ON CONFLICT ON CONSTRAINT tenant_provisionings_pkey DO UPDATE
        SET grant_sha256 = excluded.grant_sha256, operator_ref = excluded.operator_ref, prepared_at = now()
        WHERE t.used_at IS NULL AND t.request_sha256 = excluded.request_sha256;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'TENANT_REQUEST_ALREADY_USED' USING ERRCODE = '23505'; END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM set_config('operations.provisioning_key', coalesce(previous, ''), true);
    RAISE;
  END;
  PERFORM set_config('operations.provisioning_key', coalesce(previous, ''), true);
  RETURN QUERY SELECT person, org_id, member_id, secret;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION operations.prepare_tenant(text, text, text, text) FROM PUBLIC;
--> statement-breakpoint
GRANT USAGE ON SCHEMA operations TO ensemus_operator;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION operations.prepare_tenant(text, text, text, text) TO ensemus_operator;
--> statement-breakpoint

-- Whether the caller holds an unspent grant, at most ten minutes old, for exactly these three IDs. The
-- caller has to bring its secret, so asking about an organization learns nothing.
CREATE FUNCTION operations.tenant_grant_open(p_org uuid, p_membership uuid, p_user uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous text := current_setting('operations.provisioning_grant', true);
  digest text := operations.tenant_grant_digest(p_org, p_membership, p_user,
    nullif(current_setting('app.tenant_provisioning_capability', true), ''));
  valid boolean;
BEGIN
  IF nullif(current_setting('app.tenant_provisioning_capability', true), '') IS NULL OR p_org IS NULL
    OR p_membership IS NULL OR p_user IS NULL THEN RETURN false; END IF;
  PERFORM set_config('operations.provisioning_grant', digest, true);
  SELECT EXISTS (SELECT 1 FROM operations.tenant_provisionings t WHERE t.grant_sha256 = digest
    AND t.used_at IS NULL AND t.prepared_at > clock_timestamp() - interval '10 minutes') INTO valid;
  PERFORM set_config('operations.provisioning_grant', coalesce(previous, ''), true);
  RETURN valid;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('operations.provisioning_grant', coalesce(previous, ''), true);
  RAISE;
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
-- invited owner. The application has the secret's digest and nothing it could be worked back from.
CREATE FUNCTION operations.issue_owner_invitation(p_org uuid, p_membership uuid, p_user uuid, p_capability text,
  p_request_key_sha256 text, p_request_sha256 text, p_invitation uuid, p_token_sha256 text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous_key text := current_setting('operations.provisioning_key', true);
  previous_member text := current_setting('operations.owner_membership', true);
  address text;
BEGIN
  IF session_user <> 'ensemus_app' OR p_org IS DISTINCT FROM app.current_organization_id() OR p_invitation IS NULL
    OR coalesce(p_token_sha256, '') !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  PERFORM app.assert_restore_admitted();
  PERFORM set_config('operations.provisioning_key', coalesce(p_request_key_sha256, ''), true),
    set_config('operations.owner_membership', p_membership::text, true);
  UPDATE operations.tenant_provisionings t SET used_at = now()
    WHERE t.request_key_sha256 = p_request_key_sha256 AND t.request_sha256 = p_request_sha256
      AND t.grant_sha256 = operations.tenant_grant_digest(p_org, p_membership, p_user, p_capability)
      AND t.used_at IS NULL AND t.prepared_at > clock_timestamp() - interval '10 minutes';
  IF NOT FOUND THEN RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  PERFORM 1 FROM org.memberships m WHERE m.organization_id = p_org AND m.id = p_membership AND m.user_id = p_user
    AND m.role = 'owner' AND m.status = 'invited' AND m.xmin::text = (txid_current() % 4294967296)::text;
  IF NOT FOUND THEN RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  SELECT lower(u.email) INTO address FROM identity.users u WHERE u.id = p_user;
  IF address IS NULL THEN RAISE EXCEPTION 'OWNER_INVITATION_DENIED' USING ERRCODE = '42501'; END IF;
  INSERT INTO org.invitations (organization_id, id, email, role, token_hash, invited_by_membership_id, expires_at)
    VALUES (p_org, p_invitation, address, 'owner', p_token_sha256, p_membership, now() + interval '7 days');
  PERFORM set_config('operations.provisioning_key', coalesce(previous_key, ''), true),
    set_config('operations.owner_membership', coalesce(previous_member, ''), true);
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('operations.provisioning_key', coalesce(previous_key, ''), true),
    set_config('operations.owner_membership', coalesce(previous_member, ''), true);
  RAISE;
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
  IF session_user <> 'ensemus_app' OR app.current_user_id() IS NULL OR app.current_organization_id() IS NULL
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
GRANT USAGE ON SCHEMA operations TO ensemus_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION operations.accept_owner_invitation(text) TO ensemus_app;
--> statement-breakpoint

-- 0404's guard on memberships, unchanged except for the one marked case.
CREATE OR REPLACE FUNCTION org.guard_membership_management() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog AS $$
DECLARE action_allowed boolean:=false;other_owner uuid;
BEGIN
  IF TG_RELID<>'org.memberships'::regclass OR TG_OP NOT IN ('INSERT','UPDATE') THEN
    RAISE EXCEPTION 'INTERACTIVE_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  IF current_user NOT IN ('ensemus_app','ensemus_agent') THEN RETURN NEW;END IF;
  IF NEW.organization_id IS DISTINCT FROM app.current_organization_id() THEN
    RAISE EXCEPTION 'INTERACTIVE_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('member_changes:'||NEW.organization_id::text,0));
  IF TG_OP='INSERT' THEN
    -- The sole initial owner, while this transaction is creating the actual empty organization.
    IF current_user='ensemus_app' AND session_user='ensemus_app'
      AND NEW.role='owner' AND NEW.status='active' AND NEW.user_id=app.current_user_id()
      AND EXISTS(SELECT 1 FROM org.organizations o WHERE o.id=NEW.organization_id AND o.lifecycle='active'
        AND o.xmin::text=(txid_current()%4294967296)::text)
      AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id) THEN RETURN NEW;END IF;
    -- 0831: the same empty organization, opened by the operator's command for a named person. They are only
    -- invited, so they can use nothing until they accept, and it takes a grant only the operator's role can
    -- have made, for exactly this organization, membership and person.
    IF current_user='ensemus_app' AND session_user='ensemus_app'
      AND NEW.role='owner' AND NEW.status='invited' AND NEW.user_id=app.current_user_id()
      AND EXISTS(SELECT 1 FROM org.organizations o WHERE o.id=NEW.organization_id AND o.lifecycle='active'
        AND o.xmin::text=(txid_current()%4294967296)::text)
      AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id)
      AND operations.tenant_grant_open(NEW.organization_id,NEW.id,NEW.user_id) THEN RETURN NEW;END IF;
    -- A token, or a manager's claimant confirmation, was consumed in THIS transaction. xmin is
    -- server-assigned and makes an old accepted invitation unusable even after a membership deletion.
    IF current_user='ensemus_app' AND session_user='ensemus_app'
      AND NEW.status='active' AND NEW.role IN ('member','admin') AND EXISTS(
      SELECT 1 FROM org.invitations i JOIN identity.users u ON u.id=NEW.user_id AND lower(u.email)=i.email
      JOIN org.memberships inviter ON inviter.organization_id=i.organization_id AND inviter.id=i.invited_by_membership_id
      WHERE i.organization_id=NEW.organization_id AND i.role=NEW.role AND i.accepted_at IS NOT NULL
        AND i.revoked_at IS NULL AND i.expires_at>clock_timestamp()
        AND i.xmin::text=(txid_current()%4294967296)::text AND inviter.status='active' AND inviter.role IN ('owner','admin')
        AND ((i.token_hash=app.current_invitation_hash() AND NEW.user_id=app.current_user_id() AND u.email_verified)
          OR (i.claimed_by_user_id=NEW.user_id AND app.interactive_privilege_allowed('member.manage')))
    ) THEN RETURN NEW;END IF;
    -- This is only the existing member-only, explicitly enabled and currently verified SAML path.
    IF current_user='ensemus_app' AND session_user='ensemus_app'
      AND NEW.role='member' AND NEW.status='active' AND app.current_actor_type()='service'
      AND NEW.user_id=nullif(current_setting('app.sso_subject_user_id',true),'')::uuid
      AND current_setting('app.sso_subject_key',true) ~ '^[0-9a-f]{64}$'
      AND EXISTS(SELECT 1 FROM org.sso_connections c JOIN identity.sso_providers p
        ON p.provider_id=c.provider_id AND p.domain_verified
        WHERE c.organization_id=NEW.organization_id AND c.provider_id=app.current_sso_provider_id()
          AND c.state='active' AND c.domain_state='verified' AND c.auto_join) THEN RETURN NEW;END IF;
  ELSE
    -- A live scoped SCIM token can only perform the already implemented status transitions on its
    -- own link; it cannot change a role or restore a human-invalidated reactivation receipt.
    IF current_user='ensemus_app' AND session_user='ensemus_app'
      AND NEW.role=OLD.role AND app.current_actor_type()='service' AND EXISTS(
      SELECT 1 FROM org.scim_tokens t JOIN org.sso_connections c ON c.organization_id=t.organization_id AND c.id=t.connection_id
      JOIN org.sso_member_links l ON l.organization_id=c.organization_id AND l.connection_id=c.id
      WHERE t.organization_id=NEW.organization_id AND t.token_hash=app.current_scim_token_hash() AND t.state='active'
        AND c.state='active' AND c.domain_state='verified' AND l.membership_id=NEW.id
        AND ((OLD.status='active' AND NEW.status='disabled' AND l.state='active')
          OR (OLD.status='disabled' AND NEW.status='active' AND l.state='deprovisioned' AND l.deprovisioned_at IS NOT NULL))
      FOR SHARE OF t,c,l
    ) THEN action_allowed:=true;END IF;
  END IF;
  IF NOT action_allowed AND NOT app.interactive_privilege_allowed('member.manage') THEN
    RAISE EXCEPTION 'MFA_REQUIRED' USING ERRCODE='EN405';END IF;
  IF (NEW.role='owner' OR (TG_OP='UPDATE' AND OLD.role='owner')) AND NOT action_allowed
    AND NOT EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=NEW.organization_id
      AND m.id=app.current_membership_id() AND m.user_id=app.current_user_id() AND m.role='owner' AND m.status='active') THEN
    RAISE EXCEPTION 'MEMBER_OWNER_AUTHORITY_REQUIRED' USING ERRCODE='42501';END IF;
  IF TG_OP='UPDATE' AND OLD.role='owner' AND OLD.status='active' AND (NEW.role<>'owner' OR NEW.status<>'active') THEN
    SELECT m.id INTO other_owner FROM org.memberships m WHERE m.organization_id=NEW.organization_id
      AND m.id<>NEW.id AND m.role='owner' AND m.status='active' ORDER BY m.id LIMIT 1 FOR SHARE;
    IF other_owner IS NULL THEN RAISE EXCEPTION 'LAST_OWNER' USING ERRCODE='EN001';END IF;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint

-- 0571's guard on queued tenant mail, unchanged except for the one marked case. An invitation is still
-- queued only in the transaction that created it, and only to the address it names.
CREATE OR REPLACE FUNCTION platform.check_new_tenant_mail() RETURNS trigger
  LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE
  invite record;
  recent integer;
  recent_address integer;
BEGIN
  IF TG_RELID<>'platform.mail_outbox'::regclass OR TG_OP<>'INSERT' THEN
    RAISE EXCEPTION 'MAIL_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  IF NEW.status<>'queued' OR NEW.attempts<>0 OR NEW.claimed_at IS NOT NULL OR NEW.last_code IS NOT NULL
    OR NEW.provider_status IS NOT NULL OR NEW.message_id IS NOT NULL OR NEW.sent_at IS NOT NULL
    OR NEW.digest_id IS NOT NULL OR NEW.digest_due_at IS NOT NULL OR NEW.recipient_sha256 IS NOT NULL
    OR NEW.organization_id IS DISTINCT FROM app.current_organization_id() THEN
    RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  NEW.created_at := now();
  NEW.updated_at := now();
  NEW.next_attempt_at := greatest(now(), least(coalesce(NEW.next_attempt_at, now()), now()+interval '1 hour'));
  NEW.send_before := now() + CASE NEW.kind WHEN 'invitation' THEN interval '7 days'
    WHEN 'notification' THEN interval '3 days' ELSE interval '2 days' END;

  IF NEW.kind='notification' THEN
    IF pg_trigger_depth()<2
      OR current_setting('mail.notification_enqueue', true) IS DISTINCT FROM NEW.organization_id::text||':'||NEW.notification_id::text
      OR NEW.recipient_address IS NOT NULL OR NEW.link_ciphertext IS NOT NULL OR NEW.invitation_id IS NOT NULL THEN
      RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  ELSIF NEW.kind='invitation' THEN
    IF session_user<>'ensemus_app' OR current_user<>'ensemus_app'
      OR coalesce(app.current_actor_type(),'') NOT IN ('user','service')
      OR NEW.recipient_address IS NULL OR NEW.link_ciphertext IS NULL OR NEW.notification_id IS NOT NULL THEN
      RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
    SELECT i.email, i.role, i.invited_by_membership_id, i.accepted_at, i.revoked_at, i.expires_at, i.created_at INTO invite
      FROM org.invitations i WHERE i.organization_id=NEW.organization_id AND i.id=NEW.invitation_id;
    IF NOT FOUND OR invite.accepted_at IS NOT NULL OR invite.revoked_at IS NOT NULL OR invite.expires_at<=now()
      OR invite.created_at<>now()
      -- 0831: a first owner's invitation is made by the operator's command, so nobody here invited them.
      OR NOT ((app.current_actor_type()='user' AND invite.role<>'owner'
          AND invite.invited_by_membership_id IS NOT DISTINCT FROM app.current_membership_id())
        OR (app.current_actor_type()='service' AND invite.role='owner'))
      OR lower(invite.email)<>lower(btrim(NEW.recipient_address)) THEN
      RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
    NEW.recipient_address := lower(btrim(NEW.recipient_address));
    NEW.recipient_sha256 := encode(sha256(convert_to(NEW.recipient_address,'UTF8')),'hex');
    PERFORM pg_advisory_xact_lock(hashtextextended('tenant_invitation_mail:'||NEW.organization_id::text, 0));
    SELECT count(*), count(*) FILTER (WHERE m.recipient_sha256=NEW.recipient_sha256) INTO recent, recent_address
      FROM platform.mail_outbox m
     WHERE m.organization_id=NEW.organization_id AND m.kind='invitation'
       AND m.created_at>now()-interval '1 hour' AND m.status<>'suppressed';
    IF recent>=50 OR recent_address>=3 THEN
      NEW.status := 'suppressed';
      NEW.last_code := 'RATE_LIMITED';
      NEW.recipient_address := NULL;
      NEW.link_key_id := NULL;
      NEW.link_wrapped_key := NULL;
      NEW.link_iv := NULL;
      NEW.link_ciphertext := NULL;
      NEW.link_auth_tag := NULL;
    END IF;
  ELSIF NEW.kind='digest' THEN
    IF session_user<>'ensemus_mailer' OR current_user<>'ensemus_mailer'
      OR NEW.recipient_address IS NOT NULL OR NEW.link_ciphertext IS NOT NULL
      OR NEW.notification_id IS NOT NULL OR NEW.invitation_id IS NOT NULL OR NEW.reminder_number IS NOT NULL
      OR NEW.notification_kind IS NOT NULL OR NEW.recipient_membership_id IS NULL
      OR NEW.target_ref IS NULL OR NEW.target_ref !~ '^topic:(approvals|answers|billing|support|activity)$' THEN
      RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  ELSE
    RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
-- The mail worker words a first owner's invitation differently, because nobody in the workspace sent it.
GRANT SELECT (role) ON org.invitations TO ensemus_mailer;
