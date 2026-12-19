-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Access speed, third part. Not yet reviewed by a person. The equivalence test 0850 names covers it.
--
-- A fact's reader must be able to open what the fact is about. The rule looked the subject up by turning every
-- client, project or Work Unit id into text, so no index could be used and the row rules of the whole company
-- ran for each fact: 60 facts took 105 seconds among 1,000 Work Units. Now the reference is turned into an id
-- once, and the one row it names is looked up by its key.
--
-- The answer is the same because `id::text` is always the lowercase form with dashes. A reference in any other
-- spelling never matched, and still does not: it is not turned into an id at all. Each kind keeps the predicate
-- it had, and the tables keep answering through their own row policies.
--
-- An agent's scope is checked first, out loud. Before, planning the old query worked out the run's ceiling
-- whatever the fact was about, so a run whose scope is not valid was refused every fact with EN119. Looking up
-- only the one table a fact names would have let such a run read facts about people, teams and sources.
CREATE OR REPLACE FUNCTION knowledge.can_read_fact_subject(p_ref text) RETURNS boolean
LANGUAGE plpgsql STABLE AS $$
DECLARE kind text:=split_part(p_ref,':',1);
  named text:=split_part(p_ref,':',2);subject uuid;
BEGIN
  IF knowledge.is_service_actor() THEN RETURN true;END IF;
  IF current_user='ensemus_agent' AND app.current_actor_type()='agent' THEN
    PERFORM ai.run_company_ceiling(nullif(current_setting('app.agent_run_id',true),'')::uuid);
  END IF;
  IF named~'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN subject:=named::uuid;END IF;
  IF subject IS NULL THEN RETURN false;END IF;
  IF kind='client' THEN RETURN EXISTS(SELECT 1 FROM work.clients c WHERE c.id=subject);
  ELSIF kind='project' THEN RETURN EXISTS(SELECT 1 FROM work.projects p WHERE p.id=subject);
  ELSIF kind='work_unit' THEN RETURN EXISTS(SELECT 1 FROM work.work_units w WHERE w.id=subject
    AND knowledge.can_read_work(w.id,app.current_membership_id()));
  ELSIF kind='knowledge_source' THEN RETURN EXISTS(SELECT 1 FROM knowledge.sources s WHERE s.id=subject
    AND s.state='active' AND s.id IN(SELECT knowledge.readable_source_ids(app.current_membership_id())));
  ELSIF kind='membership' THEN RETURN EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=app.current_organization_id() AND m.id=subject);
  ELSIF kind='team' THEN RETURN EXISTS(SELECT 1 FROM org.teams t WHERE t.id=subject);
  END IF;
  RETURN false;
END $$;
