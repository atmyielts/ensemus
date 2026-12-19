-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Access speed, second part. Not yet reviewed by a person.
--
-- `app.current_organization_id()` first proves that no restore is waiting to be admitted, which reads
-- identity.verifications. A row policy that names it bare runs that proof again for every table each time the
-- table is looked into, and one Work Unit's rule looks into about fifteen. Inside `(SELECT ...)` it is the
-- same call with the same answer and the same refusal, made once for the statement.
--
-- Only the tables the per-row access functions (0922) look into. Each USING keeps its one predicate, and each
-- role, command and WITH CHECK is untouched, because ALTER POLICY changes only the clause it names.
--
-- work.client_readers is left as it was. Its write rules ask work.clients, whose rules read client_readers
-- again, and PostgreSQL refuses such a circle once the policy it comes back to holds a subquery. With one
-- here, nobody could change who may open a client ("infinite recursion detected in policy", 42P17).
ALTER POLICY tenant_read ON knowledge.structured_record_catalog USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY tenant_read ON knowledge.structured_work_assignments USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY tenant_scoped ON platform.tombstones USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY memberships_tenant ON org.memberships USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY memberships_self ON org.memberships USING ((SELECT app.current_organization_id()) IS NULL AND user_id=app.current_user_id());
--> statement-breakpoint
ALTER POLICY child_input_read ON ai.unproven_child_work_inputs USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY delegated_work_birth_metadata ON ai.delegated_work_births USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY delegated_receipt_metadata ON ai.delegated_input_receipts USING (organization_id=(SELECT app.current_organization_id()));
--> statement-breakpoint
ALTER POLICY tenant_scoped ON ai.agent_runs USING (organization_id=(SELECT app.current_organization_id()));
