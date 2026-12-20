-- FLAGGED FOR HUMAN SECURITY REVIEW
-- Sorting the records of a type by name and by when they were created (ADR-078 D3). The list already sorts by when
-- they changed through object_records_type_idx (0400), and by an indexed field through objects.record_values.
--
-- Nothing else is needed here. Renaming, archiving and restoring a type use the columns, the grant and the guards
-- 0407 already has: only an active owner or administrator may change a type, its version goes up by one each time,
-- and a type that is not active takes no new or changed records. An index holds only values its table holds, so
-- erasure, export and restore reach it through the table, and no role is given anything.
CREATE INDEX "object_records_name_idx" ON "objects"."records" USING btree ("organization_id","type_id",lower("display_name"),"id");
--> statement-breakpoint
CREATE INDEX "object_records_created_idx" ON "objects"."records" USING btree ("organization_id","type_id","created_at","id");
