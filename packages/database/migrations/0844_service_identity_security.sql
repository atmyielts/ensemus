-- FLAGGED FOR HUMAN SECURITY REVIEW
-- RC2 security review, finding 3 (ADR-039 D4). Not yet reviewed by a person, and not yet run.
--
-- A service is a worker's login, and no longer whoever says so. `knowledge.is_service_actor` read only
-- app.actor_type, which any session sets for itself, so a fault in the web tier that let someone choose it
-- would have passed every rule written for the workers: reading any document, client or project, and
-- changing who may read a source. 0701 and later rules ask for one worker's login themselves. The older
-- knowledge, client, provenance, purge and archive rules ask this function, and every one of them uses it
-- to allow something, never to refuse. So asking for the login here closes them all, and any rule that
-- asks it later, without restating one of them.
--
-- The logins: the platform, connector, knowledge and agent workers, and the eraser, which deletes as a
-- service in the last step of offboarding. The web tier keeps the service contexts it needs for a webhook,
-- a company sign-in and a SCIM call. None of those reaches a rule that asks this (ADR-039 D4 lists them).

-- Plain SQL with no setting of its own, so a policy still inlines it. Its OID, owner and grants stay.
CREATE OR REPLACE FUNCTION knowledge.is_service_actor() RETURNS boolean
  LANGUAGE sql STABLE
  AS $$ SELECT coalesce(session_user IN ('ensemus_worker','ensemus_connector','ensemus_knowledge','ensemus_agent','ensemus_eraser')
    AND app.current_actor_type() = 'service' AND app.current_membership_id() IS NULL, false) $$;
--> statement-breakpoint

-- The policies that trusted the bare setting without asking the function, for the same reason: object types
-- and migrations (0407), process runs (0418), model jobs (0216) and record purges (0554). Each keeps its
-- text with that one comparison replaced, as 0700 did for the login names.
DO $$
DECLARE
  p record;
  bare constant text := 'app.current_actor_type() = ''service''::text';
  q text;
  w text;
  rewritten integer := 0;
BEGIN
  FOR p IN
    SELECT pol.polname, n.nspname, c.relname,
           pg_get_expr(pol.polqual, pol.polrelid) AS qual,
           pg_get_expr(pol.polwithcheck, pol.polrelid) AS checked
      FROM pg_policy pol JOIN pg_class c ON c.oid=pol.polrelid JOIN pg_namespace n ON n.oid=c.relnamespace
     WHERE n.nspname IN ('objects','studio','ai','knowledge','work')
       AND (pol.polroles='{0}'::oid[] OR 'ensemus_app'::regrole=ANY(pol.polroles))
  LOOP
    CONTINUE WHEN strpos(coalesce(p.qual,'')||' '||coalesce(p.checked,''), bare)=0;
    q := replace(p.qual, bare, 'knowledge.is_service_actor()');
    w := replace(p.checked, bare, 'knowledge.is_service_actor()');
    IF q IS NOT NULL THEN
      EXECUTE format('ALTER POLICY %I ON %I.%I USING (%s)', p.polname, p.nspname, p.relname, q);
    END IF;
    IF w IS NOT NULL THEN
      EXECUTE format('ALTER POLICY %I ON %I.%I WITH CHECK (%s)', p.polname, p.nspname, p.relname, w);
    END IF;
    rewritten := rewritten+1;
  END LOOP;
  IF rewritten=0 THEN RAISE EXCEPTION 'SERVICE_REWRITE_FOUND_NOTHING' USING ERRCODE='EN850'; END IF;
END $$;
--> statement-breakpoint

-- Postcondition: no policy the application tier meets in these schemas still takes its word for it.
DO $$
DECLARE found text;
BEGIN
  SELECT string_agg(n.nspname||'.'||c.relname||' '||pol.polname, ', ') INTO found
    FROM pg_policy pol JOIN pg_class c ON c.oid=pol.polrelid JOIN pg_namespace n ON n.oid=c.relnamespace
   WHERE n.nspname IN ('objects','studio','ai','knowledge','work')
     AND (pol.polroles='{0}'::oid[] OR 'ensemus_app'::regrole=ANY(pol.polroles))
     AND coalesce(pg_get_expr(pol.polqual,pol.polrelid),'')||' '||coalesce(pg_get_expr(pol.polwithcheck,pol.polrelid),'')
       ~ 'current_actor_type\(\) = ''service''';
  IF found IS NOT NULL THEN
    RAISE EXCEPTION 'SERVICE_REWRITE_INCOMPLETE: %', found USING ERRCODE='EN850';
  END IF;
END $$;
--> statement-breakpoint

-- Erasure asked for the web tier's login acting as a service (0771), which is the very thing no longer
-- believed, and which the command that erases never holds: it runs in the platform worker's image with the
-- platform worker's login. Both checks now ask for that. The rest is 0771's text.
CREATE OR REPLACE FUNCTION lifecycle.deferred_erasure_clear(p_intent uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE tenant uuid:=app.current_organization_id();
BEGIN
  IF session_user<>'ensemus_worker' OR current_setting('role') NOT IN('none','ensemus_worker')
    OR NOT knowledge.is_service_actor() OR tenant IS NULL
    OR NOT lifecycle.admitted_offboarding(p_intent) THEN RETURN false;END IF;
  PERFORM 1 FROM org.organizations WHERE id=tenant FOR NO KEY UPDATE NOWAIT;
  IF NOT FOUND THEN RETURN false;END IF;
  -- Each deferred writer also advances this epoch. Locking it prevents a repeatable-read
  -- proof from missing a writer committed after its snapshot. The eraser may remove it later.
  PERFORM 1 FROM sovereign.export_epochs WHERE organization_id=tenant FOR SHARE NOWAIT;
  RETURN lifecycle.deferred_erasure_tables_empty();
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION lifecycle.erasure_object_intent(p_intent uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
  SELECT session_user='ensemus_worker' AND knowledge.is_service_actor()
    AND lifecycle.admitted_offboarding(p_intent) AND lifecycle.deferred_erasure_tables_empty()
    AND EXISTS(SELECT 1 FROM lifecycle.offboardings o WHERE o.organization_id=app.current_organization_id()
      AND o.id=p_intent AND o.state IN('erasing','reported'))
$$;
