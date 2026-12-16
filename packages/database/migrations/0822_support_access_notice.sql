-- FLAGGED FOR HUMAN SECURITY REVIEW
-- PROPOSED SECURITY SQL (ADR-024 D4, ADR-032 D8). Not yet reviewed by a person.
-- A support access request waits for one of the company's owners to agree or refuse, and nobody was told it
-- was waiting. The desk files it as ensemus_support, which reaches nothing outside support (0501), so it
-- cannot write a notice itself. As for a ticket reply (0571), a fixed definer writes exactly one kind of
-- notice, to the active owners, in the company the desk already bound. The marker names the one request.
CREATE FUNCTION support.notify_access_request() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'support.break_glass_requests'::regclass OR TG_OP <> 'INSERT' THEN
    RAISE EXCEPTION 'ACCESS_NOTICE_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF NEW.state <> 'requested' OR NEW.organization_id IS DISTINCT FROM app.current_organization_id() THEN
    RETURN NULL; END IF;
  PERFORM set_config('support.access_request_notice', NEW.id::text, true);
  INSERT INTO platform.notifications (organization_id, recipient_membership_id, kind, target_ref)
  SELECT m.organization_id, m.id, 'break_glass.requested', 'break_glass:' || NEW.id::text
    FROM org.memberships m
   WHERE m.organization_id = NEW.organization_id AND m.role = 'owner' AND m.status = 'active';
  PERFORM set_config('support.access_request_notice', '', true);
  RETURN NULL;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION support.notify_access_request() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER break_glass_requests_notify AFTER INSERT ON support.break_glass_requests
  FOR EACH ROW EXECUTE FUNCTION support.notify_access_request();
--> statement-breakpoint
-- Only while the marker is set, and only the owners of the company bound.
CREATE POLICY access_request_owners ON org.memberships FOR SELECT TO ensemus_migrator
  USING (organization_id = app.current_organization_id() AND role = 'owner' AND status = 'active'
    AND nullif(current_setting('support.access_request_notice', true), '') IS NOT NULL);
--> statement-breakpoint
CREATE POLICY access_request_notice ON platform.notifications FOR INSERT TO ensemus_migrator
  WITH CHECK (kind = 'break_glass.requested'
    AND target_ref = 'break_glass:' || current_setting('support.access_request_notice', true)
    AND organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY access_request_mail ON platform.mail_outbox FOR INSERT TO ensemus_migrator
  WITH CHECK (kind = 'notification' AND notification_kind = 'break_glass.requested'
    AND target_ref = 'break_glass:' || current_setting('support.access_request_notice', true)
    AND organization_id = app.current_organization_id());
