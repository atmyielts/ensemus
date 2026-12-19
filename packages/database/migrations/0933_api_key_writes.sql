-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-076. An API key may also make work and comment on it, when that was chosen as it was made (0905).
--   1. A key may hold work.write beside work.read. Nothing else is a scope, and every key still reads. What a
--      key holds stays fixed: 0905 lets the web tier change only revoked_at, and its trigger refuses the rest,
--      so every key made before this reads and can never do more.
--   2. A key that writes is its maker's own: work.write is born only where its person is the person making it.
--      And a request made with a key can never make or revoke a key, whoever its person is. A key that reads as
--      someone else shows only work its maker can open too, which the service asks at each request.
--   3. Each audit row made by a request with a key names that key. The database fills it in from the
--      transaction, and refuses a row that names another key, or leaves it out.
--   4. A webhook may also be told of an approval that is asked for, someone put on work, a comment and a file.
--      These events are already in the company's stream, and a delivery still carries IDs only.
--   5. A webhook's place in that stream is a time and an event, not a time alone. Everything written in one
--      transaction has one time, so a page that ended among such events could lose the rest, or repeat for ever.
ALTER TABLE "work"."api_keys" DROP CONSTRAINT "api_keys_check";
--> statement-breakpoint
-- 0905's check, with the second scope.
ALTER TABLE "work"."api_keys" ADD CONSTRAINT "api_keys_check" CHECK (char_length("work"."api_keys"."name") between 1 and 80
	and "work"."api_keys"."secret_sha256" ~ '^[0-9a-f]{64}$'
	and cardinality("work"."api_keys"."scopes") between 1 and 2
	and 'work.read' = any("work"."api_keys"."scopes")
	and "work"."api_keys"."scopes" <@ array['work.read','work.write']::text[]);
--> statement-breakpoint
ALTER POLICY key_birth ON work.api_keys
  WITH CHECK (app.is_active_web_admin() AND created_by_membership_id = app.current_membership_id()
    AND revoked_at IS NULL AND nullif(current_setting('app.api_key_id', true), '') IS NULL
    AND (NOT 'work.write' = any(scopes) OR membership_id = created_by_membership_id));
--> statement-breakpoint
ALTER POLICY key_revoke ON work.api_keys
  USING (app.is_active_web_admin() AND revoked_at IS NULL
    AND nullif(current_setting('app.api_key_id', true), '') IS NULL)
  WITH CHECK (app.is_active_web_admin() AND revoked_at IS NOT NULL);
--> statement-breakpoint

-- === Which key did it
ALTER TABLE "governance"."audit_events" ADD COLUMN "api_key_id" uuid DEFAULT nullif(current_setting('app.api_key_id', true), '')::uuid;
--> statement-breakpoint
CREATE POLICY audit_names_key ON governance.audit_events AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (api_key_id IS NOT DISTINCT FROM nullif(current_setting('app.api_key_id', true), '')::uuid);
--> statement-breakpoint

-- === What a webhook may be told. 0919's check, with four more events.
ALTER TABLE "work"."webhook_subscriptions" DROP CONSTRAINT "webhook_subscriptions_check";
--> statement-breakpoint
ALTER TABLE "work"."webhook_subscriptions" ADD CONSTRAINT "webhook_subscriptions_check" CHECK (char_length("work"."webhook_subscriptions"."name") between 1 and 80
	and char_length("work"."webhook_subscriptions"."url") <= 500
	and "work"."webhook_subscriptions"."url" ~ '^https://[a-z0-9.-]+\.[a-z]{2,63}(:443)?(/[^\s]*)?$'
	and cardinality("work"."webhook_subscriptions"."event_types") between 1 and 8
	and "work"."webhook_subscriptions"."event_types" <@ array['work.created','work.transitioned','work.owner_changed','approval.resolved','approval.requested','work.assigned','work.comment_added','work.artifact_added']::text[]);
--> statement-breakpoint

-- === A webhook's place
ALTER TABLE "work"."webhook_subscriptions" ADD COLUMN "events_after_id" uuid;
--> statement-breakpoint
GRANT SELECT (events_after_id), UPDATE (events_after_id) ON work.webhook_subscriptions TO ensemus_app;
--> statement-breakpoint
-- 0931's guard, which lets the place's second half move as the first does, forwards only. Nothing else changed.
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
    IF (to_jsonb(NEW) - ARRAY['status','stop_code','events_after','events_after_id','version'])
        IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['status','stop_code','events_after','events_after_id','version'])
      OR NEW.events_after < OLD.events_after OR NEW.version < OLD.version
      OR (NEW.events_after = OLD.events_after AND NEW.events_after_id < OLD.events_after_id) THEN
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
DO $$ BEGIN
 IF has_column_privilege('ensemus_app', 'work.api_keys', 'scopes', 'UPDATE')
   OR has_column_privilege('ensemus_app', 'work.api_keys', 'membership_id', 'UPDATE')
   OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'work.api_keys'::regclass
     AND tgname = 'api_keys_00_guard' AND tgenabled = 'O') THEN
   RAISE EXCEPTION 'API_KEY_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
