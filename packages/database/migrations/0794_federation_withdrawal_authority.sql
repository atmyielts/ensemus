-- FLAGGED FOR HUMAN SECURITY REVIEW
-- REVIEWED SECURITY SQL (ADR-035 D4). Human review remains pending.
-- Ending a grant hides every arrival on commit (0703), but withdrawing one item did not: the sender read
-- "withdrawn" while the receiver could still open the copy until the worker had deleted it, and for as long
-- as the worker was down. This gives a withdrawal the same immediate effect.
--
-- The receiver may not read the sender's row, so a fixed definer answers one question about one item the
-- receiver already holds: is it still shared. It returns no content, state or identity. The policy below
-- opens only the row that call names, and only to the definer's own owner.
CREATE POLICY withdrawal_probe ON federation.outbound_items FOR SELECT TO ensemus_migrator
  USING (id::text = current_setting('federation.withdrawal_probe', true));
--> statement-breakpoint
CREATE FUNCTION federation.item_is_shared(p_grant uuid, p_sender uuid, p_item uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous text := current_setting('federation.withdrawal_probe', true);
  shared boolean;
BEGIN
  PERFORM set_config('federation.withdrawal_probe', coalesce(p_item::text, ''), true);
  SELECT EXISTS (
    SELECT 1 FROM federation.outbound_items o
     WHERE o.organization_id = p_sender AND o.id = p_item AND o.grant_id = p_grant
       AND o.state <> 'withdrawn'
  ) INTO shared;
  PERFORM set_config('federation.withdrawal_probe', coalesce(previous, ''), true);
  RETURN shared;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('federation.withdrawal_probe', coalesce(previous, ''), true);
  RAISE;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION federation.item_is_shared(uuid, uuid, uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION federation.item_is_shared(uuid, uuid, uuid) TO ensemus_app;
--> statement-breakpoint

-- The tenant and grant tests stay first and unchanged. This only ever narrows them.
ALTER POLICY inbound_receiver_read ON federation.inbound_items
  USING (organization_id = app.current_organization_id() AND federation.grant_is_open(grant_id)
    AND federation.item_is_shared(grant_id, sender_organization_id, id));
--> statement-breakpoint
ALTER POLICY inbound_receiver_update ON federation.inbound_items
  USING (organization_id = app.current_organization_id() AND federation.grant_is_open(grant_id)
    AND federation.item_is_shared(grant_id, sender_organization_id, id));
