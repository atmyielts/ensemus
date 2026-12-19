-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-072. It needs nothing after 0929, and nothing after it needs it.
--   1. When directory sync (SCIM) turns a person on again, their keys, rules, shared inboxes and repeating work
--      are put away first, as when a person brings them back. SCIM has no person behind it, and 0860, 0901,
--      0902 and 0905 let only an administrator near those rows. Those policies stay exactly as they are. One
--      function does this one thing: it only revokes and pauses, only for the person this directory itself
--      turned off, while they are still off, and answers with IDs. Nothing can be turned on through it.
--   2. A rule made by "Copy and change" starts with what the rule it replaced had already done, so it does not
--      do it again. An administrator may write those rows only finished, and only for a rule of their own made
--      in the same transaction. Only the worker still claims one (0901).
--   3. The worker's place in a company's events is a time and an event, not a time alone. Everything written in
--      one transaction has one time, so a page that ended among such events could lose the rest, or come back
--      for ever.

-- === 1. Someone the directory turns on again
CREATE FUNCTION work.returning_scope(p_org uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(app.is_web_login() AND app.current_actor_type()='service'
    AND p_org=app.current_organization_id() AND app.current_scim_token_hash() IS NOT NULL
    AND nullif(current_setting('work.returning_person',true),'') IS NOT NULL,false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.returning_scope(uuid) FROM PUBLIC;
--> statement-breakpoint
-- Policies of the migrator alone, so they open nothing outside the function below (0772, 0919).
CREATE POLICY returning_token ON org.scim_tokens FOR SELECT TO ensemus_migrator
  USING(work.returning_scope(organization_id) AND token_hash=app.current_scim_token_hash());
--> statement-breakpoint
CREATE POLICY returning_link ON org.sso_member_links FOR SELECT TO ensemus_migrator
  USING(work.returning_scope(organization_id)
    AND membership_id::text=current_setting('work.returning_person',true));
--> statement-breakpoint
CREATE POLICY returning_member ON org.memberships FOR SELECT TO ensemus_migrator
  USING(work.returning_scope(organization_id) AND id::text=current_setting('work.returning_person',true));
--> statement-breakpoint
-- The person named, switched off by the very connection whose live token this is, and not since then by
-- anyone in the company, which clears deprovisioned_at (0403).
CREATE FUNCTION work.is_returning_person(p_org uuid,p_person uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT work.returning_scope(p_org) AND p_person::text=current_setting('work.returning_person',true)
    AND EXISTS(SELECT 1 FROM org.scim_tokens t
      JOIN org.sso_connections c ON c.organization_id=t.organization_id AND c.id=t.connection_id
        AND c.state='active' AND c.domain_state='verified'
      JOIN org.sso_member_links l ON l.organization_id=c.organization_id AND l.connection_id=c.id
        AND l.membership_id=p_person AND l.state='deprovisioned' AND l.deprovisioned_at IS NOT NULL
      JOIN org.memberships m ON m.organization_id=l.organization_id AND m.id=l.membership_id
        AND m.status='disabled'
      WHERE t.organization_id=p_org AND t.state='active' AND t.token_hash=app.current_scim_token_hash())
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.is_returning_person(uuid,uuid) FROM PUBLIC;
--> statement-breakpoint
CREATE POLICY returning_read ON work.api_keys FOR SELECT TO ensemus_migrator
  USING(work.is_returning_person(organization_id,membership_id));
--> statement-breakpoint
CREATE POLICY returning_put_away ON work.api_keys FOR UPDATE TO ensemus_migrator
  USING(work.is_returning_person(organization_id,membership_id) AND revoked_at IS NULL)
  WITH CHECK(work.is_returning_person(organization_id,membership_id) AND revoked_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY returning_read ON work.automation_rules FOR SELECT TO ensemus_migrator
  USING(work.is_returning_person(organization_id,created_by_membership_id));
--> statement-breakpoint
CREATE POLICY returning_put_away ON work.automation_rules FOR UPDATE TO ensemus_migrator
  USING(work.is_returning_person(organization_id,created_by_membership_id) AND status='active')
  WITH CHECK(work.is_returning_person(organization_id,created_by_membership_id)
    AND status='paused' AND stop_code='PERSON_LEFT');
--> statement-breakpoint
CREATE POLICY returning_read ON work.shared_inboxes FOR SELECT TO ensemus_migrator
  USING(work.is_returning_person(organization_id,owner_membership_id));
--> statement-breakpoint
CREATE POLICY returning_put_away ON work.shared_inboxes FOR UPDATE TO ensemus_migrator
  USING(work.is_returning_person(organization_id,owner_membership_id) AND status='active')
  WITH CHECK(work.is_returning_person(organization_id,owner_membership_id)
    AND status='paused' AND stop_code='PERSON_LEFT');
--> statement-breakpoint
CREATE POLICY returning_read ON work.work_schedules FOR SELECT TO ensemus_migrator
  USING(work.is_returning_person(organization_id,created_by_membership_id));
--> statement-breakpoint
CREATE POLICY returning_put_away ON work.work_schedules FOR UPDATE TO ensemus_migrator
  USING(work.is_returning_person(organization_id,created_by_membership_id) AND status='active')
  WITH CHECK(work.is_returning_person(organization_id,created_by_membership_id) AND status='paused');
--> statement-breakpoint
-- Answers what it put away, for the audit log: a kind and an ID, never a name or a title. For anyone who is
-- not such a person it changes nothing and answers nothing.
CREATE FUNCTION work.put_away_returning_person(p_person uuid) RETURNS TABLE(kind text,id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
#variable_conflict use_column
DECLARE tenant uuid:=app.current_organization_id();
  previous text:=current_setting('work.returning_person',true);
BEGIN
  IF current_user<>'ensemus_migrator' OR p_person IS NULL THEN RETURN;END IF;
  -- An error below undoes this setting with the rest.
  PERFORM set_config('work.returning_person',p_person::text,true);
  IF work.is_returning_person(tenant,p_person) THEN
    RETURN QUERY UPDATE work.api_keys k SET revoked_at=clock_timestamp()
      WHERE k.organization_id=tenant AND k.membership_id=p_person AND k.revoked_at IS NULL
      RETURNING 'api_key'::text,k.id;
    RETURN QUERY UPDATE work.automation_rules r
      SET status='paused',stop_code='PERSON_LEFT',version=r.version+1,updated_at=clock_timestamp()
      WHERE r.organization_id=tenant AND r.created_by_membership_id=p_person AND r.status='active'
      RETURNING 'automation_rule'::text,r.id;
    RETURN QUERY UPDATE work.shared_inboxes i
      SET status='paused',stop_code='PERSON_LEFT',version=i.version+1,updated_at=clock_timestamp()
      WHERE i.organization_id=tenant AND i.owner_membership_id=p_person AND i.status='active'
      RETURNING 'shared_inbox'::text,i.id;
    -- Only the worker may record a reason on a schedule (0860), so the audit entry carries it.
    RETURN QUERY UPDATE work.work_schedules s
      SET status='paused',stop_code=NULL,version=s.version+1,updated_at=clock_timestamp()
      WHERE s.organization_id=tenant AND s.created_by_membership_id=p_person AND s.status='active'
      RETURNING 'work_schedule'::text,s.id;
  END IF;
  PERFORM set_config('work.returning_person',coalesce(previous,''),true);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.put_away_returning_person(uuid) FROM PUBLIC;
--> statement-breakpoint
-- The worker logins are in ensemus_app and inherit this. For them work.returning_scope is false, whatever they
-- bind, because it asks app.is_web_login() first.
GRANT EXECUTE ON FUNCTION work.put_away_returning_person(uuid) TO ensemus_app;
--> statement-breakpoint

-- === 2. What the replaced rule had already done
-- 0901's policy, with one more way in. created_at is this transaction's own time only for a rule made in it.
ALTER POLICY firing_birth ON work.automation_firings
  WITH CHECK ((app.is_platform_worker() AND outcome = 'claimed' AND settled_at IS NULL)
    OR (app.is_active_web_admin() AND outcome IN ('done','refused') AND settled_at IS NOT NULL
      AND EXISTS (SELECT 1 FROM work.automation_rules r
        WHERE r.organization_id = automation_firings.organization_id AND r.id = automation_firings.rule_id
          AND r.created_by_membership_id = app.current_membership_id()
          AND r.version = 1 AND r.created_at = now())));
--> statement-breakpoint

-- === 3. The worker's place
ALTER TABLE "work"."automation_cursors" ADD COLUMN "events_after_id" uuid;
--> statement-breakpoint
GRANT UPDATE (events_after_id) ON work.automation_cursors TO ensemus_app;
--> statement-breakpoint
DO $$ DECLARE role text; BEGIN
 FOR role IN SELECT rolname FROM pg_roles WHERE rolname LIKE 'ensemus\_%' AND rolname<>'ensemus_migrator' LOOP
  IF has_function_privilege(role,'work.is_returning_person(uuid,uuid)','EXECUTE')
   OR has_function_privilege(role,'work.returning_scope(uuid)','EXECUTE') THEN
   RAISE EXCEPTION 'RETURNING_PERSON_POSTCONDITION' USING ERRCODE='42501';END IF;
 END LOOP;
 IF NOT has_function_privilege('ensemus_app','work.put_away_returning_person(uuid)','EXECUTE')
  OR has_table_privilege('ensemus_app','work.automation_firings','DELETE')
  OR has_column_privilege('ensemus_app','work.automation_firings','rule_id','UPDATE')
  OR EXISTS(SELECT 1 FROM pg_policy p WHERE p.polname IN ('returning_token','returning_link','returning_member',
    'returning_read','returning_put_away') AND p.polroles<>ARRAY['ensemus_migrator'::regrole::oid]) THEN
  RAISE EXCEPTION 'RETURNING_PERSON_POSTCONDITION' USING ERRCODE='42501';END IF;
END $$;
