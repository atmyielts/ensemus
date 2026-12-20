-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-079. Asking your own assistant from Telegram, in writing or by voice.
-- Three new commands join the queue of 0900, under every rule it already has (a chat its person turned on, in a
-- company that allows it, 60 an hour):
--   ask     /ask <words>: the platform worker makes a piece of work for that person and starts their assistant.
--   heard   what a voice message was understood as. Nothing is done with it but to repeat it back.
--   yes     /yes: do what was heard in this chat in the last ten minutes, once.
-- The worker acts as the person, never as more. Two narrow openings are needed, and both hold only while that
-- person's own command is pending, at the platform worker's own login:
--   * reading back the one piece of work this very transaction made for them, as 0863 does for a schedule;
--   * writing the message that starts the run, whose words must be exactly the command's, or what was heard.
-- Whether the sound of a voice message may go to the speech service this server is set up with. Off until an owner
-- or admin turns it on. It is here because the alert sender reads this table already, and nothing of schema ai.
ALTER TABLE platform.telegram_settings ADD COLUMN voice boolean DEFAULT false NOT NULL;
--> statement-breakpoint
GRANT UPDATE (voice) ON platform.telegram_settings TO ensemus_app;
--> statement-breakpoint
ALTER TABLE platform.telegram_commands DROP CONSTRAINT telegram_commands_kind_check;
--> statement-breakpoint
ALTER TABLE platform.telegram_commands ADD CONSTRAINT telegram_commands_kind_check
  CHECK ("platform"."telegram_commands"."kind" in ('new','list','reply','approve','reject','help','ask','heard','yes')
    and ("platform"."telegram_commands"."kind" not in ('ask','heard') or "platform"."telegram_commands"."body" is not null));
--> statement-breakpoint

-- The words this person's pending command asks for, or null. `p_command` only selects; it grants nothing alone.
CREATE FUNCTION platform.telegram_asked_words(p_command text) RETURNS text
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT CASE c.kind WHEN 'ask' THEN c.body ELSE heard.body END
    FROM platform.telegram_commands c
    JOIN platform.telegram_command_chats chat ON chat.organization_id = c.organization_id
      AND chat.channel_id = c.channel_id AND chat.membership_id = c.membership_id
    JOIN platform.telegram_settings s ON s.organization_id = c.organization_id AND s.work_in_telegram
    LEFT JOIN LATERAL (
      -- The newest thing heard in this chat, recent, and not already answered with a yes.
      SELECT h.body FROM platform.telegram_commands h
       WHERE h.organization_id = c.organization_id AND h.channel_id = c.channel_id
         AND h.membership_id = c.membership_id AND h.kind = 'heard' AND h.status = 'done'
         AND h.received_at <= c.received_at AND h.received_at > c.received_at - interval '10 minutes'
         AND NOT EXISTS (SELECT 1 FROM platform.telegram_commands earlier
           WHERE earlier.organization_id = c.organization_id AND earlier.channel_id = c.channel_id
             AND earlier.kind = 'yes' AND earlier.status = 'done' AND earlier.id <> c.id
             AND earlier.received_at >= h.received_at)
       ORDER BY h.received_at DESC LIMIT 1) heard ON c.kind = 'yes'
   WHERE session_user = 'ensemus_worker' AND current_user = 'ensemus_worker'
     AND c.organization_id = app.current_organization_id() AND c.id::text = p_command
     AND c.membership_id = app.current_membership_id() AND c.status = 'pending' AND c.kind IN ('ask','yes')
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION platform.telegram_asked_words(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION platform.telegram_asked_words(text) TO ensemus_app;
--> statement-breakpoint

-- 0863's reader, word for word, with the second case after it. The row's own columns decide, so it never
-- queries work.work_units from inside that table's policy.
CREATE OR REPLACE FUNCTION work.scheduled_birth_reader(p_work uuid, p_creator uuid, p_created timestamptz) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT coalesce(session_user='ensemus_worker' AND current_user='ensemus_worker'
   AND app.current_actor_type()='delegated'
   AND p_creator=app.current_membership_id() AND p_created=now()
   AND (EXISTS(SELECT 1 FROM work.work_schedules schedule JOIN org.memberships person
       ON person.organization_id=schedule.organization_id AND person.id=schedule.created_by_membership_id
     WHERE schedule.organization_id=app.current_organization_id()
       AND schedule.id::text=current_setting('app.work_schedule_id',true)
       AND schedule.created_by_membership_id=app.current_membership_id()
       AND schedule.status='active' AND schedule.agent_version_id IS NOT NULL
       AND person.user_id=app.current_user_id() AND person.status='active')
     OR (nullif(current_setting('app.standing_instruction_kind',true),'')='telegram'
       AND EXISTS(SELECT 1 FROM org.memberships person WHERE person.organization_id=app.current_organization_id()
         AND person.id=app.current_membership_id() AND person.user_id=app.current_user_id() AND person.status='active')
       AND platform.telegram_asked_words(current_setting('app.standing_instruction_ref',true)) IS NOT NULL))
   AND NOT EXISTS(SELECT 1 FROM work.work_schedule_occurrences occurrence
     WHERE occurrence.organization_id=app.current_organization_id() AND occurrence.work_unit_id=p_work)
   AND knowledge.can_read_work(p_work,app.current_membership_id()),false)
$$;
--> statement-breakpoint
DROP POLICY message_birth ON ai.run_messages;
--> statement-breakpoint
CREATE POLICY message_birth ON ai.run_messages AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (reviewable AND membership_id = app.current_membership_id()
    AND ((app.is_web_login() AND app.current_actor_type() = 'user')
      OR (app.is_platform_worker() AND app.current_actor_type() = 'delegated'
        AND nullif(current_setting('app.standing_instruction_kind', true), '') = 'telegram'
        AND body = platform.telegram_asked_words(current_setting('app.standing_instruction_ref', true))))
    AND EXISTS (SELECT 1 FROM ai.agent_runs r
      WHERE r.organization_id = run_messages.organization_id AND r.id = run_messages.agent_run_id
        AND r.initiator_membership_id = app.current_membership_id()
        AND r.work_unit_id = run_messages.work_unit_id
        AND r.parent_run_id IS NULL AND r.status = 'queued' AND r.created_at = now()));
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_roles owner ON owner.oid = p.proowner
    WHERE p.oid IN ('work.scheduled_birth_reader(uuid,uuid,timestamptz)'::regprocedure,
        'platform.telegram_asked_words(text)'::regprocedure)
      AND (p.prosecdef OR owner.rolname <> 'ensemus_migrator'
        OR p.proconfig IS DISTINCT FROM ARRAY['search_path=pg_catalog']
        OR has_function_privilege('public', p.oid, 'execute')))
    OR has_column_privilege('ensemus_mailer', 'platform.telegram_commands', 'body', 'SELECT') THEN
    RAISE EXCEPTION 'TELEGRAM_ASK_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
