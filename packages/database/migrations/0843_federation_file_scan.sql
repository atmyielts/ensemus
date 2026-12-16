-- FLAGGED FOR HUMAN SECURITY REVIEW
-- RC2 security review, finding 6 (ADR-035 D2). Not yet reviewed by a person.
-- Whether a malware scanner checked a shared file before it crossed, so the receiver can be told. An infected
-- file never crosses, so there is no word for one. Only the bridge inserts an arrival, and no login can change
-- this column afterwards: 0703 lets the application role update a person's answer and nothing else. An arrival
-- from before this has none, which reads as not checked.
ALTER TABLE federation.inbound_items ADD COLUMN file_scan text;
--> statement-breakpoint
ALTER TABLE federation.inbound_items ADD CONSTRAINT inbound_items_file_scan_check
  CHECK (file_scan IS NULL OR (file_object_key IS NOT NULL AND file_scan IN ('clean','not_scanned')));
