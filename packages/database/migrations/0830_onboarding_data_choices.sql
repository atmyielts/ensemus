-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Getting started asks two more things (Journey A, step 2): where company data must stay, and how long it
-- is kept. Both answers live in their own tables, under their own rules, and are read from there. What an
-- owner or administrator can record here is only that they left one for later, as 0413 allows for a
-- knowledge source and a model. This replaces 0413's trigger function and changes nothing else in it: the
-- same person, the same organization, the same lock and the same refusal. CREATE OR REPLACE keeps its
-- owner, its grants and the trigger that calls it.
CREATE OR REPLACE FUNCTION experience.guard_setup_choice() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 IF NEW.organization_id IS DISTINCT FROM app.current_organization_id() OR NOT experience.native_person_allowed(true)
 OR NEW.decided_by_membership_id IS DISTINCT FROM app.current_membership_id()
 OR NOT ((NEW.step_key='responsibility_statement' AND NEW.status='acknowledged')
 OR (NEW.step_key IN ('data_region','data_retention','first_knowledge_source','model_provider') AND NEW.status='skipped'))
 OR (TG_OP='UPDATE' AND (NEW.organization_id<>OLD.organization_id OR NEW.step_key<>OLD.step_key)) THEN
 RAISE EXCEPTION 'SETUP_DECISION_REQUIRED' USING ERRCODE='EN413';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('ensemus:company-onboarding:'||NEW.organization_id::text,0));
 NEW.decided_at:=clock_timestamp();RETURN NEW;
END $$;
