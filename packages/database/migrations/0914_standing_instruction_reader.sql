-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-070. The platform worker, acting for a person on that person's own standing instruction, must read the
-- one piece of work the instruction is about. work.material_reader (0754) had a case for a process run, a
-- client onboarding and, through 0863, a schedule's new work, and none for these, so rules, Telegram
-- commands, day-long approvals, retries and inbox replies found nothing. This adds the narrowest case that
-- works. Everything below must hold:
--   * the platform worker's own login, as a delegated person, active, with their own user;
--   * the transaction names one instruction (kind and ID), and it is that person's and live now:
--       rule       an active rule they saved, with a firing claimed within the hour on exactly this work;
--       telegram   a pending command from their own chat, still turned on, whose code stands for this work;
--       allowance  their live "approve similar for a day", being applied to exactly this work;
--       retry      a waiting retry of a run they started, on exactly this work;
--       inbox      a new message of an active inbox that files as them, already filed as exactly this work;
--   * the person could read the work anyway (knowledge.can_read_work);
--   * the work is public or internal, except for a retry, which continues a run the person already started.
-- The names select; they grant nothing alone. Nothing changes for any other login, actor or instruction.

ALTER TABLE "platform"."telegram_refs" ADD COLUMN "work_unit_id" uuid;
--> statement-breakpoint
ALTER TABLE "work"."approval_allowances" ADD COLUMN "applying_work_unit_id" uuid;
--> statement-breakpoint
GRANT UPDATE (applying_work_unit_id) ON work.approval_allowances TO ensemus_app;
--> statement-breakpoint

-- None of the tables read here has a policy that reads work, so this never leads back to itself.
CREATE FUNCTION work.standing_instruction_reader(p_work uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
DECLARE
  kind text := nullif(current_setting('app.standing_instruction_kind', true), '');
  ref text := nullif(current_setting('app.standing_instruction_ref', true), '');
  org uuid;
  me uuid;
  named boolean := false;
BEGIN
  IF p_work IS NULL OR kind IS NULL OR ref IS NULL OR session_user <> 'ensemus_worker'
    OR current_user <> session_user OR app.current_actor_type() IS DISTINCT FROM 'delegated' THEN
    RETURN false; END IF;
  org := app.current_organization_id();
  me := app.current_membership_id();
  IF NOT EXISTS (SELECT 1 FROM org.memberships person WHERE person.organization_id = org AND person.id = me
      AND person.user_id = app.current_user_id() AND person.status = 'active') THEN
    RETURN false; END IF;
  IF kind = 'rule' THEN
    named := EXISTS (SELECT 1 FROM work.automation_rules r JOIN work.automation_firings f
        ON f.organization_id = r.organization_id AND f.rule_id = r.id
      WHERE r.organization_id = org AND r.id::text = ref AND r.created_by_membership_id = me
        AND r.status = 'active' AND f.outcome = 'claimed' AND f.work_unit_id = p_work
        AND f.fired_at > now() - interval '1 hour');
  ELSIF kind = 'telegram' THEN
    named := EXISTS (SELECT 1 FROM platform.telegram_commands c
      JOIN platform.telegram_refs t ON t.organization_id = c.organization_id AND t.channel_id = c.channel_id
        AND t.code = c.ref_code
      JOIN platform.telegram_command_chats chat ON chat.organization_id = c.organization_id
        AND chat.channel_id = c.channel_id AND chat.membership_id = c.membership_id
      JOIN platform.telegram_settings s ON s.organization_id = c.organization_id AND s.work_in_telegram
      WHERE c.organization_id = org AND c.id::text = ref AND c.membership_id = me AND c.status = 'pending'
        AND c.kind IN ('reply','approve','reject') AND t.expires_at > now() AND t.work_unit_id = p_work);
  ELSIF kind = 'allowance' THEN
    named := EXISTS (SELECT 1 FROM work.approval_allowances a
      WHERE a.organization_id = org AND a.id::text = ref AND a.approver_membership_id = me
        AND a.ended_at IS NULL AND a.expires_at > now() AND a.applying_work_unit_id = p_work);
  ELSIF kind = 'retry' THEN
    named := EXISTS (SELECT 1 FROM work.run_retry_chains c
      WHERE c.organization_id = org AND c.original_run_id::text = ref AND c.initiator_membership_id = me
        AND c.status = 'waiting' AND c.work_unit_id = p_work);
  ELSIF kind = 'inbox' THEN
    named := EXISTS (SELECT 1 FROM work.shared_inbox_messages m JOIN work.shared_inboxes i
        ON i.organization_id = m.organization_id AND i.id = m.inbox_id
      WHERE m.organization_id = org AND m.id::text = ref AND m.status = 'new' AND m.work_unit_id = p_work
        AND i.status = 'active' AND i.owner_membership_id = me);
  END IF;
  IF NOT named THEN RETURN false; END IF;
  -- class_rank is one-based: public 1, internal 2.
  IF kind <> 'retry' AND coalesce(knowledge.class_rank(knowledge.work_scope_class(p_work)), 99) > 2 THEN
    RETURN false; END IF;
  RETURN coalesce(knowledge.can_read_work(p_work, me), false);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.standing_instruction_reader(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.standing_instruction_reader(uuid) TO ensemus_app;
--> statement-breakpoint

-- The reader every policy already asks, kept whole under another name, with the new case after it. Its own
-- text is copied from the catalog, so this stands on whatever it says when this runs.
DO $$
DECLARE
  definition text;
  header constant text := 'CREATE OR REPLACE FUNCTION work.material_reader(';
BEGIN
  definition := pg_get_functiondef('work.material_reader(uuid)'::regprocedure);
  IF strpos(definition, header) <> 1 OR strpos(definition, 'standing_instruction') <> 0 THEN
    RAISE EXCEPTION 'MATERIAL_READER_DEFINITION_CHANGED' USING ERRCODE = '42501'; END IF;
  EXECUTE replace(definition, header, 'CREATE OR REPLACE FUNCTION work.material_reader_before_instructions(');
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.material_reader_before_instructions(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.material_reader_before_instructions(uuid) TO ensemus_app;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION work.material_reader(p_work uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
BEGIN
  IF work.material_reader_before_instructions(p_work) THEN RETURN true; END IF;
  RETURN work.standing_instruction_reader(p_work);
END $$;
--> statement-breakpoint

-- A comment is still its author's own. The worker may write one for them only from a rule or a chat reply.
DROP POLICY comment_own_birth ON work.work_comments;
--> statement-breakpoint
CREATE POLICY comment_own_birth ON work.work_comments AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (author_membership_id = app.current_membership_id() AND (
    (app.current_actor_type() = 'user' AND work.material_reader(work_unit_id))
    OR (current_setting('app.standing_instruction_kind', true) IN ('rule','telegram')
      AND work.standing_instruction_reader(work_unit_id))));
--> statement-breakpoint

-- Work a rule or an inbox has just made is named on its firing or message before anything more is done to
-- it. Named once, it cannot be changed to other work.
DROP POLICY firing_settle ON work.automation_firings;
--> statement-breakpoint
CREATE POLICY firing_settle ON work.automation_firings AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND outcome = 'claimed')
  WITH CHECK (app.is_platform_worker() AND ((outcome IN ('done','refused') AND settled_at IS NOT NULL)
    OR (outcome = 'claimed' AND settled_at IS NULL AND work_unit_id IS NOT NULL)));
--> statement-breakpoint
DROP POLICY message_filing ON work.shared_inbox_messages;
--> statement-breakpoint
CREATE POLICY message_filing ON work.shared_inbox_messages AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND status = 'new')
  WITH CHECK (app.is_platform_worker() AND ((status IN ('filed','skipped') AND filed_at IS NOT NULL)
    OR (status = 'new' AND filed_at IS NULL AND work_unit_id IS NOT NULL)));
--> statement-breakpoint
CREATE FUNCTION work.guard_named_work() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_OP <> 'UPDATE' OR TG_RELID NOT IN ('work.automation_firings'::regclass, 'work.shared_inbox_messages'::regclass) THEN
    RAISE EXCEPTION 'NAMED_WORK_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF OLD.work_unit_id IS NOT NULL AND NEW.work_unit_id IS DISTINCT FROM OLD.work_unit_id THEN
    RAISE EXCEPTION 'NAMED_WORK_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_named_work() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER automation_firings_01_named_work BEFORE UPDATE ON work.automation_firings
  FOR EACH ROW EXECUTE FUNCTION work.guard_named_work();
--> statement-breakpoint
CREATE TRIGGER shared_inbox_messages_02_named_work BEFORE UPDATE ON work.shared_inbox_messages
  FOR EACH ROW EXECUTE FUNCTION work.guard_named_work();
--> statement-breakpoint

-- Only the worker counts a use or names the work an allowance is being applied to.
CREATE OR REPLACE FUNCTION work.guard_approval_allowance() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  moving constant text[] := ARRAY['uses','ended_at','applying_work_unit_id'];
BEGIN
  IF TG_RELID <> 'work.approval_allowances'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'ALLOWANCE_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  IF (to_jsonb(NEW) - moving) IS DISTINCT FROM (to_jsonb(OLD) - moving)
    OR NEW.uses < OLD.uses OR NEW.uses > OLD.uses + 1
    OR ((NEW.uses <> OLD.uses OR NEW.applying_work_unit_id IS DISTINCT FROM OLD.applying_work_unit_id)
      AND session_user <> 'ensemus_worker') THEN
    RAISE EXCEPTION 'ALLOWANCE_FIXED' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc p JOIN pg_roles owner ON owner.oid = p.proowner
      WHERE p.oid IN ('work.material_reader(uuid)'::regprocedure, 'work.material_reader_before_instructions(uuid)'::regprocedure,
        'work.standing_instruction_reader(uuid)'::regprocedure)
        AND (p.prosecdef OR owner.rolname <> 'ensemus_migrator'
          OR p.proconfig IS DISTINCT FROM ARRAY['search_path=pg_catalog']
          OR has_function_privilege('public', p.oid, 'execute'))) THEN
    RAISE EXCEPTION 'STANDING_READER_POSTCONDITION' USING ERRCODE = '42501'; END IF;
  IF (SELECT count(*) FROM pg_policy pol WHERE NOT pol.polpermissive AND
      ((pol.polrelid = 'work.work_comments'::regclass AND pol.polname = 'comment_own_birth')
      OR (pol.polrelid = 'work.automation_firings'::regclass AND pol.polname = 'firing_settle')
      OR (pol.polrelid = 'work.shared_inbox_messages'::regclass AND pol.polname = 'message_filing'))) <> 3 THEN
    RAISE EXCEPTION 'STANDING_POLICY_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
