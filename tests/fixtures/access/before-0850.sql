-- The access functions and row policies as they were after migration 0919, before 0850 to 0853 replaced them.
-- Written by PostgreSQL itself (pg_get_functiondef, pg_get_expr) from a database where those four had not run.
-- tests/integration/access-speed-equivalence.test.ts puts them back inside a transaction it rolls back, and
-- compares their answers with the ones installed now. Nothing else may use this file.
CREATE OR REPLACE FUNCTION ai.delegated_receipt_readable(p_child uuid, p_viewer uuid, p_protection text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$
  SELECT coalesce(EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=app.current_organization_id()
    AND receipt.child_run_id=p_child AND receipt.redacted_at IS NULL AND knowledge.class_rank(receipt.classification)<=knowledge.class_rank(p_protection)
    AND EXISTS(SELECT 1 FROM ai.delegated_work_births witness WHERE witness.organization_id=receipt.organization_id
      AND ROW(witness.work_unit_id,witness.child_run_id,witness.parent_run_id,witness.proposal_id,witness.snapshot_id,witness.birth_content_sha256,witness.classification)
        =ROW(receipt.child_work_unit_id,receipt.child_run_id,receipt.parent_run_id,receipt.proposal_id,receipt.snapshot_id,receipt.birth_content_sha256,receipt.classification))
    AND knowledge.retained_input_scope_readable(receipt.input_inventory,p_viewer,p_protection)),false)
$function$
;
CREATE OR REPLACE FUNCTION knowledge.structured_record_class_before_objects(p_kind text, p_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE
AS $function$
  SELECT CASE WHEN c.record_kind='project' THEN CASE WHEN c.parent_record_id IS NULL THEN 'internal'
    ELSE (SELECT parent.classification FROM knowledge.structured_record_catalog parent
      WHERE parent.organization_id=c.organization_id AND parent.record_kind='client' AND parent.record_id=c.parent_record_id AND parent.alive
        AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=parent.organization_id AND t.target_type='client' AND t.target_id=parent.record_id)) END
    ELSE c.classification END
  FROM knowledge.structured_record_catalog c WHERE c.organization_id=app.current_organization_id()
    AND c.record_kind=p_kind AND c.record_id=p_id AND c.alive
    AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=c.organization_id AND t.target_type=c.record_kind AND t.target_id=c.record_id)
$function$
;
CREATE OR REPLACE FUNCTION knowledge.structured_record_readable_before_objects(p_kind text, p_id uuid, p_viewer uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  SELECT coalesce(EXISTS(SELECT 1 FROM knowledge.structured_record_catalog c JOIN org.memberships m
    ON m.organization_id=c.organization_id AND m.id=p_viewer AND m.status='active'
    LEFT JOIN knowledge.structured_record_catalog scope ON scope.organization_id=c.organization_id
      AND scope.record_kind=CASE WHEN c.record_kind='project' THEN 'client' ELSE c.record_kind END
      AND scope.record_id=CASE WHEN c.record_kind='project' THEN c.parent_record_id ELSE c.record_id END
    WHERE c.organization_id=app.current_organization_id() AND c.record_kind=p_kind AND c.record_id=p_id AND c.alive
      AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=c.organization_id AND t.target_type=c.record_kind AND t.target_id=c.record_id)
      AND ((c.record_kind='project' AND c.parent_record_id IS NULL) OR (scope.alive
        AND scope.classification IN ('public','internal','confidential','restricted')
        AND NOT EXISTS(SELECT 1 FROM platform.tombstones t WHERE t.organization_id=scope.organization_id AND t.target_type=scope.record_kind AND t.target_id=scope.record_id) AND (
        scope.classification IN ('public','internal') OR scope.owner_membership_id=p_viewer
        OR (scope.classification='confidential' AND m.role IN ('owner','admin'))
        OR (scope.record_kind='client' AND EXISTS(SELECT 1 FROM work.client_readers r
          WHERE r.organization_id=scope.organization_id AND r.client_id=scope.record_id AND r.membership_id=p_viewer))
        OR (scope.record_kind='work_unit' AND EXISTS(SELECT 1 FROM knowledge.structured_work_assignments a
          WHERE a.organization_id=scope.organization_id AND a.work_unit_id=scope.record_id AND a.membership_id=p_viewer))
      )))),false)
$function$
;
CREATE OR REPLACE FUNCTION objects.record_class(p_record uuid)
 RETURNS text
 LANGUAGE sql
 STABLE
AS $function$
 SELECT CASE WHEN knowledge.class_rank(c.classification)>=knowledge.class_rank(t.classification) THEN c.classification ELSE t.classification END
 FROM knowledge.structured_record_catalog c JOIN objects.type_acl_catalog t ON t.organization_id=c.organization_id AND t.type_id=c.parent_record_id
 WHERE c.organization_id=app.current_organization_id() AND c.record_kind='object_record' AND c.record_id=p_record AND c.alive
 AND NOT EXISTS(SELECT 1 FROM platform.tombstones x WHERE x.organization_id=c.organization_id AND x.target_type='object_record' AND x.target_id=c.record_id)
$function$
;
CREATE OR REPLACE FUNCTION objects.record_readable(p_record uuid, p_viewer uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
 SELECT coalesce(EXISTS(SELECT 1 FROM knowledge.structured_record_catalog c JOIN org.memberships m ON m.organization_id=c.organization_id AND m.id=p_viewer AND m.status='active'
 WHERE c.organization_id=app.current_organization_id() AND c.record_kind='object_record' AND c.record_id=p_record AND c.alive
 AND (objects.record_class(p_record) IN ('public','internal') OR (objects.record_class(p_record)='confidential' AND (c.owner_membership_id=m.id OR m.role IN ('owner','admin'))) OR (objects.record_class(p_record)='restricted' AND c.owner_membership_id=m.id))),false)
$function$
;
CREATE OR REPLACE FUNCTION knowledge.work_own_scope_readable_0419(p_work uuid, p_viewer uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$
  SELECT EXISTS(SELECT 1 FROM knowledge.structured_record_catalog own JOIN org.memberships viewer
    ON viewer.organization_id=own.organization_id AND viewer.id=p_viewer AND viewer.status='active'
    CROSS JOIN LATERAL(SELECT greatest(knowledge.class_rank(own.classification),coalesce((SELECT max(knowledge.class_rank(receipt.classification))
      FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=own.organization_id AND receipt.child_work_unit_id=own.record_id),0)) own_rank) protection
    WHERE own.organization_id=app.current_organization_id() AND own.record_kind='work_unit' AND own.record_id=p_work AND own.alive
      AND NOT EXISTS(SELECT 1 FROM platform.tombstones tomb WHERE tomb.organization_id=own.organization_id AND tomb.target_type='work_unit' AND tomb.target_id=own.record_id)
      AND(protection.own_rank IN(1,2) OR own.owner_membership_id=p_viewer OR(protection.own_rank=3 AND viewer.role IN('owner','admin'))
        OR EXISTS(SELECT 1 FROM knowledge.structured_work_assignments assignment WHERE assignment.organization_id=own.organization_id
          AND assignment.work_unit_id=own.record_id AND assignment.membership_id=p_viewer))
      AND(own.parent_record_id IS NULL OR knowledge.structured_record_readable('project',own.parent_record_id,p_viewer)))
$function$
;
CREATE OR REPLACE FUNCTION knowledge.work_scope_base_class_0419(p_work uuid)
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$
  -- Registered knowledge.class_rank is one-based: public1/internal2/confidential3/restricted4.
  SELECT CASE greatest(knowledge.class_rank(own.classification),coalesce(knowledge.class_rank(knowledge.structured_record_class('project',own.parent_record_id)),0))
    WHEN 4 THEN 'restricted' WHEN 3 THEN 'confidential' WHEN 2 THEN 'internal' ELSE 'public' END
  FROM knowledge.structured_record_catalog own WHERE own.organization_id=app.current_organization_id()
    AND own.record_kind='work_unit' AND own.record_id=p_work AND own.alive
    AND NOT EXISTS(SELECT 1 FROM platform.tombstones tomb WHERE tomb.organization_id=own.organization_id AND tomb.target_type='work_unit' AND tomb.target_id=own.record_id)
    AND(own.parent_record_id IS NULL OR knowledge.structured_record_class('project',own.parent_record_id) IS NOT NULL)
$function$
;
CREATE OR REPLACE FUNCTION knowledge.work_scope_class(p_work uuid)
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$
  SELECT CASE greatest(knowledge.class_rank(base.classification),coalesce((SELECT max(knowledge.class_rank(receipt.classification))
      FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=app.current_organization_id() AND receipt.child_work_unit_id=p_work),0))
    WHEN 4 THEN 'restricted' WHEN 3 THEN 'confidential' WHEN 2 THEN 'internal' ELSE 'public' END
  FROM(SELECT knowledge.work_scope_base_class_0419(p_work) classification) base WHERE base.classification IS NOT NULL
$function$
;
CREATE OR REPLACE FUNCTION knowledge.inherited_work_inputs_readable(p_work uuid, p_viewer uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$
  SELECT NOT EXISTS(SELECT 1 FROM ai.unproven_child_work_inputs unknown_input
      WHERE unknown_input.organization_id=app.current_organization_id() AND unknown_input.work_unit_id=p_work)
    AND NOT EXISTS(SELECT 1 FROM ai.delegated_work_births witness WHERE witness.organization_id=app.current_organization_id() AND witness.work_unit_id=p_work
      AND NOT EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=witness.organization_id AND receipt.child_run_id=witness.child_run_id))
    AND NOT EXISTS(SELECT 1 FROM ai.agent_runs child WHERE child.organization_id=app.current_organization_id() AND child.work_unit_id=p_work AND child.parent_run_id IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=child.organization_id AND receipt.child_run_id=child.id))
    AND NOT EXISTS(SELECT 1 FROM ai.delegated_input_receipts receipt WHERE receipt.organization_id=app.current_organization_id() AND receipt.child_work_unit_id=p_work
      AND NOT ai.delegated_receipt_readable(receipt.child_run_id,p_viewer,knowledge.work_scope_class(p_work)))
$function$
;
CREATE OR REPLACE FUNCTION knowledge.work_scope_readable(p_work uuid, p_viewer uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$
  SELECT knowledge.work_own_scope_readable_0419(p_work,p_viewer) AND knowledge.inherited_work_inputs_readable(p_work,p_viewer)
$function$
;
CREATE OR REPLACE FUNCTION knowledge.can_read_fact_subject(p_ref text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$
  SELECT knowledge.is_service_actor() OR CASE split_part(p_ref,':',1)
    WHEN 'client' THEN EXISTS(SELECT 1 FROM work.clients c WHERE c.id::text=split_part(p_ref,':',2))
    WHEN 'project' THEN EXISTS(SELECT 1 FROM work.projects p WHERE p.id::text=split_part(p_ref,':',2))
    WHEN 'work_unit' THEN EXISTS(SELECT 1 FROM work.work_units w WHERE w.id::text=split_part(p_ref,':',2)
      AND knowledge.can_read_work(w.id,app.current_membership_id()))
    WHEN 'knowledge_source' THEN EXISTS(SELECT 1 FROM knowledge.sources s WHERE s.id::text=split_part(p_ref,':',2)
      AND s.state='active' AND s.id IN(SELECT knowledge.readable_source_ids(app.current_membership_id())))
    WHEN 'membership' THEN EXISTS(SELECT 1 FROM org.memberships m WHERE m.organization_id=app.current_organization_id() AND m.id::text=split_part(p_ref,':',2))
    WHEN 'team' THEN EXISTS(SELECT 1 FROM org.teams t WHERE t.id::text=split_part(p_ref,':',2)) ELSE false END
$function$
;
ALTER POLICY tenant_read ON knowledge.structured_record_catalog USING ((organization_id = app.current_organization_id()));
ALTER POLICY tenant_read ON knowledge.structured_work_assignments USING ((organization_id = app.current_organization_id()));
ALTER POLICY tenant_scoped ON platform.tombstones USING ((organization_id = app.current_organization_id()));
ALTER POLICY memberships_tenant ON org.memberships USING ((organization_id = app.current_organization_id()));
ALTER POLICY memberships_self ON org.memberships USING (((app.current_organization_id() IS NULL) AND (user_id = app.current_user_id())));
ALTER POLICY child_input_read ON ai.unproven_child_work_inputs USING ((organization_id = app.current_organization_id()));
ALTER POLICY delegated_work_birth_metadata ON ai.delegated_work_births USING ((organization_id = app.current_organization_id()));
ALTER POLICY delegated_receipt_metadata ON ai.delegated_input_receipts USING ((organization_id = app.current_organization_id()));
ALTER POLICY tenant_scoped ON ai.agent_runs USING ((organization_id = app.current_organization_id()));
ALTER POLICY work_parent_authority ON work.work_units USING ((knowledge.is_service_actor() OR ((EXISTS ( SELECT 1
   FROM org.memberships m
  WHERE ((m.organization_id = work_units.organization_id) AND (m.id = app.current_membership_id()) AND (m.user_id = app.current_user_id()) AND (m.status = 'active'::text)))) AND ((project_id IS NULL) OR knowledge.structured_record_readable('project'::text, project_id, app.current_membership_id())))));
ALTER POLICY inherited_work_body_read ON work.work_units USING (knowledge.inherited_work_inputs_readable(id, app.current_membership_id()));
ALTER POLICY work_material_read ON work.work_units USING ((work.material_reader(id) OR work.scheduled_birth_reader(id, created_by_membership_id, created_at)));
ALTER POLICY approval_work_material_read ON work.approvals USING (work.material_reader(work_unit_id));
