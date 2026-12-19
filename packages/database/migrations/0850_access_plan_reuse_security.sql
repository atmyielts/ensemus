-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Access speed. Not yet reviewed by a person. No rule here is meant to change who can see anything:
-- tests/integration/access-speed-equivalence.test.ts runs the definitions from before this file beside these,
-- on the same rows, for every kind of login, person and class, and fails on one different answer.
--
-- Why they were slow. PostgreSQL 17 plans the statements of a LANGUAGE sql function again each time the query
-- that calls it starts. These call one another, so checking one row planned the same dozen statements again,
-- row policies and all, and a list of 1,000 Work Units spent some 24 seconds doing little else.
--
-- What changed. Two things, and the conditions are copied, not rewritten.
--  1. The three rules a row of work is checked against are now each written once, as a function that returns
--     the row when the rule allows it: knowledge.record_open_to, knowledge.work_own_open_to and
--     knowledge.work_input_refusals (which returns a row for each refusal). PostgreSQL folds such a function
--     into the query that uses it, so a list checks each row with index lookups and starts no new query. The
--     row policies use them in 0853. The yes-or-no functions of before ask the same ones.
--  2. The yes-or-no functions are LANGUAGE plpgsql, which keeps its plans for the session.
--
-- Kept plans and row security. A kept plan holds the row policies of the role it was made for. PostgreSQL
-- marks such a plan and makes it again when the role differs, but only for a statement plpgsql keeps itself,
-- never for a LANGUAGE sql function held open inside a plpgsql expression. That is why every function here
-- that reads a table by itself is plpgsql, down to the last one, and why the three above are only ever used
-- in FROM, where they are folded into the statement. The equivalence test switches roles inside one
-- transaction to hold this.
--
-- The three have no `SET search_path`, because PostgreSQL will not fold a function that has one. They are
-- written as BEGIN ATOMIC instead: every name in them was resolved here, and no caller's path can change it.
-- They run with the caller's rights, as everything here does. Nothing becomes SECURITY DEFINER, and CREATE OR
-- REPLACE keeps each owner and grant.
--
-- `OFFSET 0` in an EXISTS below an OR is part of the rule's safety; do not tidy it away. Without it PostgreSQL
-- may answer the EXISTS from a hash table. When it also copies the OR down to the scan, the two copies share
-- one subplan, and a new viewer refreshes the table of the first copy only: in a query about several people the
-- second still holds the assignments of the person before. The equivalence test caught this, and checks the plan.
CREATE FUNCTION knowledge.record_open_to(p_kind text,p_id uuid,p_viewer uuid) RETURNS SETOF uuid
LANGUAGE sql STABLE BEGIN ATOMIC
  SELECT p_id FROM knowledge.structured_record_catalog c JOIN org.memberships m
    ON m.organization_id=c.organization_id AND m.id=p_viewer AND m.status='active'
    LEFT JOIN knowledge.structured_record_catalog scope ON scope.organization_id=c.organization_id
      AND scope.record_kind=CASE WHEN c.record_kind='project' THEN 'client' ELSE c.record_kind END
      AND scope.record_id=CASE WHEN c.record_kind='project' THEN c.parent_record_id ELSE c.record_id END
    WHERE c.organization_id=(SELECT app.current_organization_id()) AND c.record_kind=p_kind AND c.record_id=p_id AND c.alive
      AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=c.organization_id AND t.target_type=c.record_kind AND t.target_id=c.record_id)
      AND ((c.record_kind='project' AND c.parent_record_id IS NULL) OR (scope.alive
        AND scope.classification IN ('public','internal','confidential','restricted')
        AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=scope.organization_id AND t.target_type=scope.record_kind AND t.target_id=scope.record_id OFFSET 0) AND (
        scope.classification IN ('public','internal') OR scope.owner_membership_id=p_viewer
        OR (scope.classification='confidential' AND m.role IN ('owner','admin'))
        OR (scope.record_kind='client' AND EXISTS(SELECT 1 FROM work.client_readers r
          WHERE r.organization_id=scope.organization_id AND r.client_id=scope.record_id AND r.membership_id=p_viewer OFFSET 0))
        OR (scope.record_kind='work_unit' AND EXISTS(SELECT 1 FROM knowledge.structured_work_assignments a
          WHERE a.organization_id=scope.organization_id AND a.work_unit_id=scope.record_id AND a.membership_id=p_viewer OFFSET 0))
      )));
END;
--> statement-breakpoint
CREATE FUNCTION knowledge.work_own_open_to(p_work uuid,p_viewer uuid) RETURNS SETOF uuid
LANGUAGE sql STABLE BEGIN ATOMIC
  SELECT p_work FROM knowledge.structured_record_catalog own JOIN org.memberships viewer
    ON viewer.organization_id=own.organization_id AND viewer.id=p_viewer AND viewer.status='active'
    CROSS JOIN LATERAL(SELECT greatest(knowledge.class_rank(own.classification),coalesce((SELECT max(knowledge.class_rank(receipt.classification))
      FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=own.organization_id AND receipt.child_work_unit_id=own.record_id),0)) own_rank) protection
    WHERE own.organization_id=(SELECT app.current_organization_id()) AND own.record_kind='work_unit' AND own.record_id=p_work AND own.alive
      AND NOT EXISTS(SELECT 1 FROM platform.tombstones tomb WHERE tomb.organization_id=own.organization_id AND tomb.target_type='work_unit' AND tomb.target_id=own.record_id)
      AND(protection.own_rank IN(1,2) OR own.owner_membership_id=p_viewer OR(protection.own_rank=3 AND viewer.role IN('owner','admin'))
        OR EXISTS(SELECT 1 FROM knowledge.structured_work_assignments assignment WHERE assignment.organization_id=own.organization_id
          AND assignment.work_unit_id=own.record_id AND assignment.membership_id=p_viewer OFFSET 0))
      AND(own.parent_record_id IS NULL OR EXISTS(SELECT 1 FROM knowledge.record_open_to('project',own.parent_record_id,p_viewer)));
END;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION ai.delegated_receipt_readable(p_child uuid,p_viewer uuid,p_protection text) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
DECLARE org uuid:=app.current_organization_id();
BEGIN
  RETURN coalesce(EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=org
    AND receipt.child_run_id=p_child AND receipt.redacted_at IS NULL AND knowledge.class_rank(receipt.classification)<=knowledge.class_rank(p_protection)
    AND EXISTS(SELECT 1 FROM ai.delegated_work_births witness WHERE witness.organization_id=receipt.organization_id
      AND ROW(witness.work_unit_id,witness.child_run_id,witness.parent_run_id,witness.proposal_id,witness.snapshot_id,witness.birth_content_sha256,witness.classification)
        =ROW(receipt.child_work_unit_id,receipt.child_run_id,receipt.parent_run_id,receipt.proposal_id,receipt.snapshot_id,receipt.birth_content_sha256,receipt.classification))
    AND knowledge.retained_input_scope_readable(receipt.input_inventory,p_viewer,p_protection)),false);
END $$;
--> statement-breakpoint
-- One row for each reason the inputs handed down to a Work Unit cannot be shown: the four tests, in their order.
-- It returns the id it was given and names no other column, because a role may read only the ones the tests use.
CREATE FUNCTION knowledge.work_input_refusals(p_work uuid,p_viewer uuid) RETURNS SETOF uuid
LANGUAGE sql STABLE BEGIN ATOMIC
  SELECT p_work FROM ai.unproven_child_work_inputs unknown_input
    WHERE unknown_input.organization_id=(SELECT app.current_organization_id()) AND unknown_input.work_unit_id=p_work
  UNION ALL SELECT p_work FROM ai.delegated_work_births witness
    WHERE witness.organization_id=(SELECT app.current_organization_id()) AND witness.work_unit_id=p_work
      AND NOT EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=witness.organization_id AND receipt.child_run_id=witness.child_run_id)
  UNION ALL SELECT p_work FROM ai.agent_runs child
    WHERE child.organization_id=(SELECT app.current_organization_id()) AND child.work_unit_id=p_work AND child.parent_run_id IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=child.organization_id AND receipt.child_run_id=child.id)
  UNION ALL SELECT p_work FROM ai.delegated_input_receipts receipt
    WHERE receipt.organization_id=(SELECT app.current_organization_id()) AND receipt.child_work_unit_id=p_work
      AND NOT ai.delegated_receipt_readable(receipt.child_run_id,p_viewer,knowledge.work_scope_class(p_work));
END;
--> statement-breakpoint
REVOKE ALL ON FUNCTION knowledge.record_open_to(text,uuid,uuid),knowledge.work_own_open_to(uuid,uuid),knowledge.work_input_refusals(uuid,uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION knowledge.record_open_to(text,uuid,uuid),knowledge.work_own_open_to(uuid,uuid),knowledge.work_input_refusals(uuid,uuid) TO ensemus_app;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.structured_record_class_before_objects(p_kind text,p_id uuid) RETURNS text
LANGUAGE plpgsql STABLE AS $$
DECLARE org uuid:=app.current_organization_id();
BEGIN
  RETURN (SELECT CASE WHEN c.record_kind='project' THEN CASE WHEN c.parent_record_id IS NULL THEN 'internal'
    ELSE (SELECT parent.classification FROM knowledge.structured_record_catalog parent
      WHERE parent.organization_id=c.organization_id AND parent.record_kind='client' AND parent.record_id=c.parent_record_id AND parent.alive
        AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=parent.organization_id AND t.target_type='client' AND t.target_id=parent.record_id)) END
    ELSE c.classification END
  FROM knowledge.structured_record_catalog c WHERE c.organization_id=org
    AND c.record_kind=p_kind AND c.record_id=p_id AND c.alive
    AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=c.organization_id AND t.target_type=c.record_kind AND t.target_id=c.record_id));
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.structured_record_readable_before_objects(p_kind text,p_id uuid,p_viewer uuid) RETURNS boolean
LANGUAGE plpgsql STABLE AS $$
BEGIN
  RETURN EXISTS(SELECT 1 FROM knowledge.record_open_to(p_kind,p_id,p_viewer));
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION objects.record_class(p_record uuid) RETURNS text
LANGUAGE plpgsql STABLE AS $$
DECLARE org uuid:=app.current_organization_id();
BEGIN
  RETURN (SELECT CASE WHEN knowledge.class_rank(c.classification)>=knowledge.class_rank(t.classification) THEN c.classification ELSE t.classification END
    FROM knowledge.structured_record_catalog c JOIN objects.type_acl_catalog t ON t.organization_id=c.organization_id AND t.type_id=c.parent_record_id
    WHERE c.organization_id=org AND c.record_kind='object_record' AND c.record_id=p_record AND c.alive
      AND NOT EXISTS(SELECT 1 FROM platform.tombstones x WHERE x.organization_id=c.organization_id AND x.target_type='object_record' AND x.target_id=c.record_id));
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION objects.record_readable(p_record uuid,p_viewer uuid) RETURNS boolean
LANGUAGE plpgsql STABLE AS $$
DECLARE org uuid:=app.current_organization_id();class text:=objects.record_class(p_record);
BEGIN
  RETURN coalesce(EXISTS(SELECT 1 FROM knowledge.structured_record_catalog c JOIN org.memberships m ON m.organization_id=c.organization_id AND m.id=p_viewer AND m.status='active'
    WHERE c.organization_id=org AND c.record_kind='object_record' AND c.record_id=p_record AND c.alive
      AND (class IN ('public','internal') OR (class='confidential' AND (c.owner_membership_id=m.id OR m.role IN ('owner','admin'))) OR (class='restricted' AND c.owner_membership_id=m.id))),false);
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.work_own_scope_readable_0419(p_work uuid,p_viewer uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
BEGIN
  RETURN EXISTS(SELECT 1 FROM knowledge.work_own_open_to(p_work,p_viewer));
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.work_scope_base_class_0419(p_work uuid) RETURNS text
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
DECLARE org uuid:=app.current_organization_id();
BEGIN
  -- Registered knowledge.class_rank is one-based: public1/internal2/confidential3/restricted4.
  RETURN (SELECT CASE greatest(knowledge.class_rank(own.classification),coalesce(knowledge.class_rank(knowledge.structured_record_class('project',own.parent_record_id)),0))
      WHEN 4 THEN 'restricted' WHEN 3 THEN 'confidential' WHEN 2 THEN 'internal' ELSE 'public' END
    FROM knowledge.structured_record_catalog own WHERE own.organization_id=org
      AND own.record_kind='work_unit' AND own.record_id=p_work AND own.alive
      AND NOT EXISTS(SELECT 1 FROM platform.tombstones tomb WHERE tomb.organization_id=own.organization_id AND tomb.target_type='work_unit' AND tomb.target_id=own.record_id)
      AND(own.parent_record_id IS NULL OR knowledge.structured_record_class('project',own.parent_record_id) IS NOT NULL));
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.work_scope_class(p_work uuid) RETURNS text
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
DECLARE org uuid:=app.current_organization_id();base text:=knowledge.work_scope_base_class_0419(p_work);
BEGIN
  IF base IS NULL THEN RETURN NULL;END IF;
  RETURN CASE greatest(knowledge.class_rank(base),coalesce((SELECT max(knowledge.class_rank(receipt.classification))
      FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=org AND receipt.child_work_unit_id=p_work),0))
    WHEN 4 THEN 'restricted' WHEN 3 THEN 'confidential' WHEN 2 THEN 'internal' ELSE 'public' END;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.inherited_work_inputs_readable(p_work uuid,p_viewer uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
BEGIN
  RETURN NOT EXISTS(SELECT 1 FROM knowledge.work_input_refusals(p_work,p_viewer));
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION knowledge.work_scope_readable(p_work uuid,p_viewer uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
BEGIN
  RETURN EXISTS(SELECT 1 FROM knowledge.work_own_open_to(p_work,p_viewer))
    AND NOT EXISTS(SELECT 1 FROM knowledge.work_input_refusals(p_work,p_viewer));
END $$;
