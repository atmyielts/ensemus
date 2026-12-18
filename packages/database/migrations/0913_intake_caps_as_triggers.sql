-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-053 and ADR-054. 0901's event_birth and 0902's message_intake each counted waiting rows of their own
-- table inside the table's own insert policy, which PostgreSQL refuses as infinite recursion, so a rule's web
-- address and an inbox's forwarding address could never add anything. The same rules now stand without the
-- count, and the count moves to a BEFORE INSERT trigger, which reads under the caller's own policies (a
-- rule's address sees what waits for its rule; an inbox's address sees what waits in its inbox). Nothing
-- else about who may insert changes.
DROP POLICY event_birth ON work.automation_events;
--> statement-breakpoint
CREATE POLICY event_birth ON work.automation_events AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (status = 'pending' AND settled_at IS NULL AND (app.is_platform_worker()
    OR (kind = 'webhook' AND EXISTS (SELECT 1 FROM work.automation_rules r
      WHERE r.organization_id = automation_events.organization_id AND r.id = automation_events.rule_id
        AND r.status = 'active' AND work.rule_hook_matches(r.hook_token_sha256)))));
--> statement-breakpoint
DROP POLICY message_intake ON work.shared_inbox_messages;
--> statement-breakpoint
CREATE POLICY message_intake ON work.shared_inbox_messages AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (status = 'new' AND filed_at IS NULL AND category IS NULL AND work_unit_id IS NULL
    AND reply_action_id IS NULL AND result_code IS NULL
    AND EXISTS (SELECT 1 FROM work.shared_inboxes i
      WHERE i.organization_id = shared_inbox_messages.organization_id AND i.id = shared_inbox_messages.inbox_id
        AND i.status = 'active' AND work.inbox_intake_matches(i.intake_token_sha256)));
--> statement-breakpoint
CREATE FUNCTION work.cap_waiting_intake() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'INTAKE_CAP_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  -- The platform worker files its own events; only the outside addresses are capped.
  IF app.is_platform_worker() THEN RETURN NEW; END IF;
  IF TG_RELID = 'work.automation_events'::regclass THEN
    IF (SELECT count(*) FROM work.automation_events waiting
        WHERE waiting.organization_id = NEW.organization_id AND waiting.rule_id = NEW.rule_id
          AND waiting.status = 'pending') >= 100 THEN
      RAISE EXCEPTION 'AUTOMATION_EVENTS_WAITING' USING ERRCODE = '54000'; END IF;
  ELSIF TG_RELID = 'work.shared_inbox_messages'::regclass THEN
    IF (SELECT count(*) FROM work.shared_inbox_messages waiting
        WHERE waiting.organization_id = NEW.organization_id AND waiting.inbox_id = NEW.inbox_id
          AND waiting.status = 'new') >= 500 THEN
      RAISE EXCEPTION 'INBOX_MESSAGES_WAITING' USING ERRCODE = '54000'; END IF;
  ELSE
    RAISE EXCEPTION 'INTAKE_CAP_TARGET_INVALID' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.cap_waiting_intake() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER automation_events_01_cap BEFORE INSERT ON work.automation_events
  FOR EACH ROW EXECUTE FUNCTION work.cap_waiting_intake();
--> statement-breakpoint
CREATE TRIGGER shared_inbox_messages_01_cap BEFORE INSERT ON work.shared_inbox_messages
  FOR EACH ROW EXECUTE FUNCTION work.cap_waiting_intake();
--> statement-breakpoint
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid IN ('work.automation_events'::regclass,
     'work.shared_inbox_messages'::regclass) AND pg_get_expr(p.polwithcheck, p.polrelid) ~ 'count\(')
 THEN RAISE EXCEPTION 'INTAKE_CAP_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
