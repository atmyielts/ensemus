-- REVIEWED SECURITY SQL (ADR-024 D4, ADR-029). Changes here need human review, never agent approval.
-- FLAGGED FOR HUMAN SECURITY REVIEW: written by an agent and not yet reviewed by a person.
--
-- 0918: identity.begin_auth_restore refuses while a runtime login is connected to the database it is about to
-- fence, because a session that outlives the restore can go on reading and writing it. 0422 listed the logins
-- of its own time. Later ones were never added: ensemus_worker, ensemus_connector and ensemus_knowledge
-- (0700), ensemus_mailer (0571), and the two an operator turns on, ensemus_federation (0703) and
-- ensemus_marketplace (0651). Each of those could stay connected through a restore with nothing said.
--
-- This is 0422's body with those six added to that one list. Nothing else changes: the signature, the owner,
-- who may execute it, the fence, the rotation and the revocations are the same. A role that does not exist on
-- an install matches no session. sovereign-restore.mjs asks the same question before it replaces anything, and
-- tests/unit/sovereign-restore-readers.test.ts fails if either list misses a login compose/postgres creates.
DO $$ BEGIN
 IF current_user<>'ensemus_migrator' OR EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user AND(rolsuper OR rolbypassrls)) THEN
  RAISE EXCEPTION 'AUTH_RESTORE_READERS_OWNER_REQUIRED' USING ERRCODE='42501';END IF;
 IF to_regprocedure('identity.begin_auth_restore(uuid,text)') IS NULL
  OR to_regprocedure('identity.lock_auth_restore_authority()') IS NULL
  OR to_regprocedure('sovereign.rotate_material_restore_generation()') IS NULL THEN
  RAISE EXCEPTION 'AUTH_RESTORE_READERS_PREREQUISITE_REQUIRED' USING ERRCODE='EN422';END IF;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION identity.begin_auth_restore(p_backup uuid,p_manifest_sha256 text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE generation uuid:=gen_random_uuid();observed timestamptz:=clock_timestamp();previous text;previous_gen text;
BEGIN
 IF current_user<>'ensemus_migrator' OR session_user<>'ensemus_migrator' OR p_backup IS NULL
  OR p_manifest_sha256 IS NULL OR p_manifest_sha256!~'^[0-9a-f]{64}$' THEN
  RAISE EXCEPTION 'AUTH_RESTORE_OPERATOR_REQUIRED' USING ERRCODE='42501';END IF;
 IF EXISTS(SELECT 1 FROM pg_stat_activity WHERE datname=current_database() AND usename IN(
  'ensemus_app','ensemus_agent','ensemus_worker','ensemus_connector','ensemus_knowledge',
  'ensemus_mailer','ensemus_federation','ensemus_marketplace','ensemus_auth','ensemus_dispatcher',
  'ensemus_secrets','ensemus_operator','ensemus_support','ensemus_eraser')) THEN
  RAISE EXCEPTION 'AUTH_RESTORE_READERS_STILL_CONNECTED' USING ERRCODE='EN422';END IF;
 PERFORM v.id FROM identity.verifications v WHERE v.id='68766d8e-9f7d-4b87-b881-bb4c3ff1654b'
  AND v.identifier='ensemus-auth-restore:v1' FOR UPDATE NOWAIT;
 IF NOT FOUND THEN RAISE EXCEPTION 'RESTORE_PENDING' USING ERRCODE='EN422';END IF;
 PERFORM identity.lock_auth_restore_authority();
 -- The same transaction fences all backed-up material proofs. Missing 0515 refuses the begin.
 PERFORM sovereign.rotate_material_restore_generation();
 observed:=clock_timestamp();
 previous:=current_setting('identity.auth_restore_operation',true);
 previous_gen:=current_setting('identity.auth_restore_generation',true);
 BEGIN
  PERFORM set_config('identity.auth_restore_operation','begin',true);
  UPDATE identity.verifications SET value=jsonb_build_object('version',1,'generation',generation,
   'phase','pending','backupId',p_backup,'manifestSha256',p_manifest_sha256,'cutoff',observed,
   'notBefore',observed+interval '15 minutes','invalidation',NULL,'securitySha256',NULL,
   'externalReviewSha256',NULL,'externalReviewBytes',NULL,'admittedAt',NULL)::text WHERE id='68766d8e-9f7d-4b87-b881-bb4c3ff1654b';
  -- A dump can resurrect a consumed invitation or a revoked SCIM bearer. Keep their history,
  -- but make every outstanding grant inert; a later owner must issue genuinely new credentials.
  PERFORM set_config('identity.auth_restore_operation','reconcile',true),
   set_config('identity.auth_restore_generation',generation::text,true);
  UPDATE org.invitations SET revoked_at=clock_timestamp() WHERE accepted_at IS NULL AND revoked_at IS NULL;
  UPDATE org.scim_tokens SET state='revoked',revoked_at=coalesce(revoked_at,clock_timestamp())
   WHERE state<>'revoked' OR revoked_at IS NULL;
 EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('identity.auth_restore_operation',coalesce(previous,''),true),
   set_config('identity.auth_restore_generation',coalesce(previous_gen,''),true);RAISE;END;
 PERFORM set_config('identity.auth_restore_operation',coalesce(previous,''),true),
  set_config('identity.auth_restore_generation',coalesce(previous_gen,''),true);
 RETURN generation;
END $$;
REVOKE ALL ON FUNCTION identity.begin_auth_restore(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION identity.begin_auth_restore(uuid,text) TO ensemus_migrator;
