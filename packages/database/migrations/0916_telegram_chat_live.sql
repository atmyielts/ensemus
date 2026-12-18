-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-052 D2, ADR-070. A linked chat is shown only to its own person at the web login (0862, own_channel), so
-- the platform worker's check that a chat is still linked found no row, and every command was refused as not
-- turned on. That policy stays as it is. The worker may ask one question instead, about one chat and one
-- person it already names: is this that person's own Telegram chat, linked right now? It gets yes or no, and
-- nothing else about the chat. The standing instruction reader (0914) now asks it too, so a chat unlinked
-- after its command was queued opens no work.

-- Only inside a function of the migrator's that a worker login has called, and only in the bound tenant.
CREATE POLICY telegram_chat_live_read ON platform.alert_channels FOR SELECT TO ensemus_migrator
  USING (session_user = 'ensemus_worker' AND organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE FUNCTION platform.telegram_chat_live(p_channel uuid, p_person uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> 'ensemus_worker'
    OR current_setting('role', true) NOT IN ('none','ensemus_worker')
    OR app.current_organization_id() IS NULL OR p_channel IS NULL OR p_person IS NULL THEN
    RETURN false; END IF;
  RETURN EXISTS (SELECT 1 FROM platform.alert_channels c
    WHERE c.organization_id = app.current_organization_id() AND c.id = p_channel AND c.membership_id = p_person
      AND c.kind = 'telegram' AND c.status = 'active');
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION platform.telegram_chat_live(uuid,uuid)
  FROM PUBLIC, ensemus_app, ensemus_connector, ensemus_knowledge, ensemus_agent;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION platform.telegram_chat_live(uuid,uuid) TO ensemus_worker;
--> statement-breakpoint

-- One more condition on the Telegram case, and no other change to the reader's text.
DO $$
DECLARE
  definition text;
  anchor constant text := 'AND c.kind IN (''reply'',''approve'',''reject'')';
BEGIN
  definition := pg_get_functiondef('work.standing_instruction_reader(uuid)'::regprocedure);
  IF (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1
    OR strpos(definition, 'telegram_chat_live') <> 0 THEN
    RAISE EXCEPTION 'STANDING_READER_DEFINITION_CHANGED' USING ERRCODE = '42501'; END IF;
  EXECUTE replace(definition, anchor,
    anchor || ' AND platform.telegram_chat_live(c.channel_id, c.membership_id)');
END $$;
--> statement-breakpoint
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_roles owner ON owner.oid = p.proowner
      WHERE p.oid = 'platform.telegram_chat_live(uuid,uuid)'::regprocedure AND p.prosecdef
        AND owner.rolname = 'ensemus_migrator' AND p.proconfig = ARRAY['search_path=pg_catalog'])
    OR has_function_privilege('public', 'platform.telegram_chat_live(uuid,uuid)', 'execute')
    OR has_function_privilege('ensemus_app', 'platform.telegram_chat_live(uuid,uuid)', 'execute')
    OR has_function_privilege('ensemus_agent', 'platform.telegram_chat_live(uuid,uuid)', 'execute')
    OR NOT has_function_privilege('ensemus_worker', 'platform.telegram_chat_live(uuid,uuid)', 'execute') THEN
    RAISE EXCEPTION 'CHAT_LIVE_POSTCONDITION' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_roles owner ON owner.oid = p.proowner
      WHERE p.oid = 'work.standing_instruction_reader(uuid)'::regprocedure AND NOT p.prosecdef
        AND owner.rolname = 'ensemus_migrator' AND p.proconfig = ARRAY['search_path=pg_catalog']
        AND strpos(p.prosrc, 'telegram_chat_live') > 0)
    OR has_function_privilege('public', 'work.standing_instruction_reader(uuid)', 'execute')
    OR NOT has_function_privilege('ensemus_app', 'work.standing_instruction_reader(uuid)', 'execute') THEN
    RAISE EXCEPTION 'STANDING_READER_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
