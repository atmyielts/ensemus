-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-073 D2 and D3. Changing the workers' sealing key needs two things the database refused or could not say:
--   1. A webhook's signing secret is sealed in its own row (0919), and 0905's guard fixes that row but for its
--      status and its place. The platform worker may now put the same value's data key under another key: the
--      two columns that say which key wraps it, together, and nothing else with them. The sealed value itself,
--      its IV and its tag still cannot change, and neither the web tier nor any other login gains anything.
--   2. Nobody could ask, across companies, which key still seals something in use. The broker's login can now,
--      through one fixed function that answers with IDs, counts and a time. It returns no sealed value, and
--      that login could already read every sealed secret one company at a time.
DO $$ BEGIN
 IF current_user<>'ensemus_migrator' OR EXISTS(SELECT 1 FROM pg_roles WHERE rolname=current_user AND(rolsuper OR rolbypassrls)) THEN
  RAISE EXCEPTION 'SEALING_ROTATION_OWNER_REQUIRED' USING ERRCODE='42501';END IF;
 IF to_regprocedure('app.is_platform_worker()') IS NULL OR to_regprocedure('app.current_auth_restore_generation()') IS NULL
  OR to_regprocedure('work.guard_outgoing_webhooks()') IS NULL THEN
  RAISE EXCEPTION 'SEALING_ROTATION_PREREQUISITE_REQUIRED' USING ERRCODE='EN422';END IF;
END $$;
--> statement-breakpoint

-- === 1. A webhook's data key under another key
GRANT UPDATE (signing_key_id, signing_wrapped_key) ON work.webhook_subscriptions TO ensemus_worker;
--> statement-breakpoint
-- 0905's guard, with the one added case at the top of the subscription branch and nothing else.
CREATE OR REPLACE FUNCTION work.guard_outgoing_webhooks() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP <> 'UPDATE' THEN RAISE EXCEPTION 'OUTGOING_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF TG_RELID = 'work.api_keys'::regclass THEN
    IF (to_jsonb(NEW) - 'revoked_at') IS DISTINCT FROM (to_jsonb(OLD) - 'revoked_at') THEN
      RAISE EXCEPTION 'API_KEY_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.webhook_subscriptions'::regclass THEN
    IF OLD.signing_key_id IS NOT NULL AND NEW.signing_key_id IS NOT NULL
      AND NEW.signing_key_id <> OLD.signing_key_id
      AND NEW.signing_wrapped_key IS NOT NULL AND NEW.signing_wrapped_key <> OLD.signing_wrapped_key
      AND (to_jsonb(NEW) - ARRAY['signing_key_id','signing_wrapped_key'])
        IS NOT DISTINCT FROM (to_jsonb(OLD) - ARRAY['signing_key_id','signing_wrapped_key']) THEN
      IF app.is_platform_worker() THEN RETURN NEW; END IF;
    END IF;
    IF (to_jsonb(NEW) - ARRAY['status','stop_code','events_after','version'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','stop_code','events_after','version'])
      OR NEW.events_after < OLD.events_after OR NEW.version < OLD.version THEN
      RAISE EXCEPTION 'WEBHOOK_SUBSCRIPTION_FIXED' USING ERRCODE = '42501'; END IF;
  ELSIF TG_RELID = 'work.outgoing_webhook_deliveries'::regclass THEN
    IF (to_jsonb(NEW) - ARRAY['status','attempts','next_attempt_at','last_status','last_code','settled_at'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','attempts','next_attempt_at','last_status','last_code','settled_at'])
      OR NEW.attempts < OLD.attempts THEN
      RAISE EXCEPTION 'WEBHOOK_DELIVERY_FIXED' USING ERRCODE = '42501'; END IF;
  ELSE
    RAISE EXCEPTION 'OUTGOING_GUARD_TARGET_INVALID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint

-- === 2. Which key still seals something in use
-- The tables force row security on their owner too. These open them to it only inside the function below.
DO $$ DECLARE target regclass; BEGIN
 FOREACH target IN ARRAY ARRAY['secrets.sealed_secrets'::regclass,'work.webhook_subscriptions'::regclass,
  'platform.account_mail_outbox'::regclass,'platform.mail_outbox'::regclass] LOOP
  EXECUTE format('CREATE POLICY sealing_key_use ON %s FOR SELECT TO ensemus_migrator
   USING(session_user=''ensemus_secrets'' AND current_setting(''secrets.sealing_key_use'',true)=pg_current_xact_id()::text)',target);
 END LOOP;
END $$;
--> statement-breakpoint
CREATE FUNCTION secrets.sealing_key_use()
 RETURNS TABLE(organization_id uuid, place text, key_id text, held integer, needed_until timestamptz)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF current_user<>'ensemus_migrator' OR session_user<>'ensemus_secrets' THEN
  RAISE EXCEPTION 'SEALING_KEY_USE_REFUSED' USING ERRCODE='42501';END IF;
 -- Refuses while a restore is not yet admitted, as every read of a sealed secret does.
 PERFORM app.current_auth_restore_generation();
 PERFORM set_config('secrets.sealing_key_use',pg_current_xact_id()::text,true);
 RETURN QUERY
  SELECT s.organization_id,'secrets'::text,s.key_id,count(*)::integer,NULL::timestamptz
   FROM secrets.sealed_secrets s WHERE s.revoked_at IS NULL GROUP BY s.organization_id,s.key_id
  UNION ALL
  SELECT w.organization_id,'webhooks'::text,w.signing_key_id,count(*)::integer,NULL::timestamptz
   FROM work.webhook_subscriptions w WHERE w.signing_key_id IS NOT NULL GROUP BY w.organization_id,w.signing_key_id
  UNION ALL
  -- 0571 fixes a link until its message settles, and then erases it. Past its time it is never sent.
  SELECT NULL::uuid,'mail'::text,a.link_key_id,count(*)::integer,max(a.send_before)
   FROM platform.account_mail_outbox a WHERE a.link_key_id IS NOT NULL AND a.send_before>clock_timestamp() GROUP BY a.link_key_id
  UNION ALL
  SELECT m.organization_id,'mail'::text,m.link_key_id,count(*)::integer,max(m.send_before)
   FROM platform.mail_outbox m WHERE m.link_key_id IS NOT NULL AND m.send_before>clock_timestamp()
   GROUP BY m.organization_id,m.link_key_id;
 PERFORM set_config('secrets.sealing_key_use','',true);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION secrets.sealing_key_use() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION secrets.sealing_key_use() TO ensemus_secrets;
--> statement-breakpoint
DO $$ DECLARE role text;part text; BEGIN
 FOR role IN SELECT rolname FROM pg_roles WHERE rolname LIKE 'ensemus\_%' AND rolname<>'ensemus_migrator' LOOP
  IF role<>'ensemus_secrets' AND has_function_privilege(role,'secrets.sealing_key_use()','EXECUTE') THEN
   RAISE EXCEPTION 'SEALING_KEY_USE_POSTCONDITION' USING ERRCODE='42501';END IF;
  FOREACH part IN ARRAY ARRAY['signing_key_id','signing_wrapped_key','signing_iv','signing_ciphertext','signing_auth_tag'] LOOP
   IF has_column_privilege(role,'work.webhook_subscriptions',part,'UPDATE')
    AND NOT(role='ensemus_worker' AND part IN('signing_key_id','signing_wrapped_key')) THEN
    RAISE EXCEPTION 'WEBHOOK_REWRAP_POSTCONDITION' USING ERRCODE='42501';END IF;
  END LOOP;
 END LOOP;
 IF has_column_privilege('ensemus_app','work.webhook_subscriptions','signing_wrapped_key','SELECT') THEN
  RAISE EXCEPTION 'WEBHOOK_SECRET_READABLE' USING ERRCODE='42501';END IF;
END $$;
