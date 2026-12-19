-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-071. Two faults in the ways in and out that need no sign-in (0901, 0902, 0905, 0911):
--   1. A webhook's signing secret was kept as plain text. It is now sealed to the workers' public key, as
--      every other stored secret is, in columns of its own row, so it goes when the row goes.
--        ensemus_app (web)  writes a sealed secret and reads back only which key sealed it.
--        ensemus_worker     reads the sealed parts; opening them also takes the private key it is given.
--      SQL holds no key, so a secret already stored cannot be sealed here. Its row stays, paused, with the
--      plain text dropped, until an admin adds that webhook again. Treat those old secrets as exposed.
--   2. A restored backup brings back a link, a key or an address that someone had since revoked or removed.
--      work.close_restored_doors shuts every one of them, beside identity.begin_auth_restore and in its
--      transaction, as that function already does for invitations and SCIM tokens. Only the offline
--      migrator can run it, only for the pending generation, and it can only revoke or pause.
DO $$ BEGIN
 IF current_user<>'ensemus_migrator' OR EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user AND(rolsuper OR rolbypassrls)) THEN
  RAISE EXCEPTION 'PUBLIC_DOORS_OWNER_REQUIRED' USING ERRCODE='42501';END IF;
 IF to_regprocedure('identity.auth_restore_control()') IS NULL THEN
  RAISE EXCEPTION 'PUBLIC_DOORS_PREREQUISITE_REQUIRED' USING ERRCODE='EN422';END IF;
END $$;
--> statement-breakpoint

-- === 1. The signing secret, sealed
ALTER TABLE "work"."webhook_subscriptions" ADD COLUMN "signing_key_id" text;
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" ADD COLUMN "signing_wrapped_key" bytea;
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" ADD COLUMN "signing_iv" bytea;
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" ADD COLUMN "signing_ciphertext" bytea;
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" ADD COLUMN "signing_auth_tag" bytea;
--> statement-breakpoint
-- The table forces row security on its owner too, so the owner needs a policy to pause what is there. Both
-- are dropped again below, in this same migration.
CREATE POLICY sealing_pause_read ON work.webhook_subscriptions FOR SELECT TO ensemus_migrator USING (true);
--> statement-breakpoint
CREATE POLICY sealing_pause ON work.webhook_subscriptions FOR UPDATE TO ensemus_migrator
  USING (true) WITH CHECK (status = 'paused' AND stop_code = 'NEW_SECRET_NEEDED');
--> statement-breakpoint
UPDATE work.webhook_subscriptions
  SET status = 'paused', stop_code = 'NEW_SECRET_NEEDED', version = version + 1;
--> statement-breakpoint
DROP POLICY sealing_pause ON work.webhook_subscriptions;
--> statement-breakpoint
DROP POLICY sealing_pause_read ON work.webhook_subscriptions;
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" DROP CONSTRAINT "webhook_subscriptions_check";
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" DROP COLUMN "signing_secret";
--> statement-breakpoint
-- 0905's check, without the plain text.
ALTER TABLE "work"."webhook_subscriptions" ADD CONSTRAINT "webhook_subscriptions_check" CHECK (char_length("work"."webhook_subscriptions"."name") between 1 and 80
	and char_length("work"."webhook_subscriptions"."url") <= 500
	and "work"."webhook_subscriptions"."url" ~ '^https://[a-z0-9.-]+\.[a-z]{2,63}(:443)?(/[^\s]*)?$'
	and cardinality("work"."webhook_subscriptions"."event_types") between 1 and 4
	and "work"."webhook_subscriptions"."event_types" <@ array['work.created','work.transitioned','work.owner_changed','approval.resolved']::text[]);
--> statement-breakpoint
-- Sealed whole, or not there at all; and one with no secret can never be turned on.
ALTER TABLE "work"."webhook_subscriptions" ADD CONSTRAINT "webhook_subscriptions_sealed_check" CHECK (
	num_nulls("work"."webhook_subscriptions"."signing_key_id", "work"."webhook_subscriptions"."signing_wrapped_key", "work"."webhook_subscriptions"."signing_iv", "work"."webhook_subscriptions"."signing_ciphertext", "work"."webhook_subscriptions"."signing_auth_tag") in (0, 5)
	and ("work"."webhook_subscriptions"."signing_key_id" is null or ("work"."webhook_subscriptions"."signing_key_id" ~ '^[0-9a-f]{32}$'
		and octet_length("work"."webhook_subscriptions"."signing_wrapped_key") between 256 and 1024
		and octet_length("work"."webhook_subscriptions"."signing_iv") = 12
		and octet_length("work"."webhook_subscriptions"."signing_ciphertext") = 43
		and octet_length("work"."webhook_subscriptions"."signing_auth_tag") = 16))
	and ("work"."webhook_subscriptions"."status" = 'paused' or "work"."webhook_subscriptions"."signing_key_id" is not null));
--> statement-breakpoint
GRANT SELECT (signing_key_id) ON work.webhook_subscriptions TO ensemus_app;
--> statement-breakpoint
GRANT SELECT (signing_wrapped_key, signing_iv, signing_ciphertext, signing_auth_tag)
  ON work.webhook_subscriptions TO ensemus_worker;
--> statement-breakpoint

-- === 2. What a restore closes
DO $$ DECLARE target regclass; BEGIN
 FOREACH target IN ARRAY ARRAY['work.portal_access'::regclass,'work.api_keys'::regclass,
  'work.automation_rules'::regclass,'work.shared_inboxes'::regclass,'work.webhook_subscriptions'::regclass] LOOP
  EXECUTE format('CREATE POLICY restore_close_read ON %s FOR SELECT TO ensemus_migrator
   USING(session_user=''ensemus_migrator'' AND current_setting(''identity.auth_restore_operation'',true)=''reconcile'')',target);
  EXECUTE format('CREATE POLICY restore_close ON %s FOR UPDATE TO ensemus_migrator
   USING(session_user=''ensemus_migrator'' AND current_setting(''identity.auth_restore_operation'',true)=''reconcile'')
   WITH CHECK(session_user=''ensemus_migrator'' AND current_setting(''identity.auth_restore_operation'',true)=''reconcile'')',target);
 END LOOP;
END $$;
--> statement-breakpoint
CREATE FUNCTION work.close_restored_doors(p_generation uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE body jsonb;previous text:=current_setting('identity.auth_restore_operation',true);
 previous_gen text:=current_setting('identity.auth_restore_generation',true);
BEGIN
 IF current_user<>'ensemus_migrator' OR session_user<>'ensemus_migrator' OR p_generation IS NULL THEN
  RAISE EXCEPTION 'AUTH_RESTORE_OPERATOR_REQUIRED' USING ERRCODE='42501';END IF;
 body:=identity.auth_restore_control();
 IF body->>'phase' IS DISTINCT FROM 'pending' OR body->>'generation' IS DISTINCT FROM p_generation::text THEN
  RAISE EXCEPTION 'AUTH_RESTORE_GENERATION_CHANGED' USING ERRCODE='EN422';END IF;
 PERFORM set_config('identity.auth_restore_operation','reconcile',true),
  set_config('identity.auth_restore_generation',p_generation::text,true);
 -- Gone for good, like an invitation: someone who still needs one is given a new one.
 UPDATE work.portal_access SET revoked_at=clock_timestamp() WHERE revoked_at IS NULL;
 UPDATE work.api_keys SET revoked_at=clock_timestamp() WHERE revoked_at IS NULL;
 -- Paused, with why. An admin who still wants one turns it on again, and its address works as before.
 UPDATE work.automation_rules SET status='paused',stop_code='RESTORED',version=version+1,updated_at=clock_timestamp()
  WHERE status='active' AND hook_token_sha256 IS NOT NULL;
 UPDATE work.shared_inboxes SET status='paused',stop_code='RESTORED',version=version+1,updated_at=clock_timestamp()
  WHERE status='active';
 UPDATE work.webhook_subscriptions SET status='paused',stop_code='RESTORED',version=version+1 WHERE status='active';
 -- An error above undoes these two with the rest of the transaction.
 PERFORM set_config('identity.auth_restore_operation',coalesce(previous,''),true),
  set_config('identity.auth_restore_generation',coalesce(previous_gen,''),true);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.close_restored_doors(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.close_restored_doors(uuid) TO ensemus_migrator;
--> statement-breakpoint
DO $$ DECLARE role text;part text; BEGIN
 FOREACH part IN ARRAY ARRAY['signing_wrapped_key','signing_iv','signing_ciphertext','signing_auth_tag'] LOOP
  IF has_column_privilege('ensemus_app','work.webhook_subscriptions',part,'SELECT')
   OR has_column_privilege('ensemus_app','work.webhook_subscriptions',part,'UPDATE') THEN
   RAISE EXCEPTION 'WEBHOOK_SECRET_READABLE' USING ERRCODE='42501';END IF;
 END LOOP;
 IF has_column_privilege('ensemus_app','work.webhook_subscriptions','signing_key_id','UPDATE')
  OR EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid='work.webhook_subscriptions'::regclass
   AND attname='signing_secret' AND NOT attisdropped) THEN
  RAISE EXCEPTION 'WEBHOOK_SEALING_POSTCONDITION' USING ERRCODE='42501';END IF;
 FOR role IN SELECT rolname FROM pg_roles WHERE rolname LIKE 'ensemus\_%' AND rolname<>'ensemus_migrator' LOOP
  IF has_function_privilege(role,'work.close_restored_doors(uuid)','EXECUTE') THEN
   RAISE EXCEPTION 'RESTORE_CLOSE_POSTCONDITION' USING ERRCODE='42501';END IF;
 END LOOP;
END $$;
