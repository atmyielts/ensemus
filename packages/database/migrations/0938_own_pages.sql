-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-077. A person's own Home and pages. A page is an ordered list of blocks: which section it is, and for a
-- note its text. It holds nothing a block found, so opening one reads everything again as the reader.
--   ensemus_app (web)    a person makes, changes and removes only their own, and everyone active in the company
--                        reads the ones shared with it. An owner or admin has no right more than anyone else:
--                        a private page is its own person's alone.
--   ensemus_worker       nothing. It is in ensemus_app, and app.is_active_web_person() is false for it.
--   ensemus_agent        nothing at all.
CREATE TABLE "experience"."pages" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"owner_membership_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"visibility" text DEFAULT 'private' NOT NULL,
	"blocks" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pages_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "pages_kind_check" CHECK ("experience"."pages"."kind" in ('home','page')
		and "experience"."pages"."visibility" in ('private','company')
		and ("experience"."pages"."kind" = 'page' or ("experience"."pages"."visibility" = 'private' and "experience"."pages"."title" = ''))),
	CONSTRAINT "pages_title_check" CHECK ("experience"."pages"."kind" = 'home' or char_length("experience"."pages"."title") between 1 and 120),
	CONSTRAINT "pages_version_check" CHECK ("experience"."pages"."version" > 0),
	CONSTRAINT "pages_blocks_check" CHECK (case when jsonb_typeof("experience"."pages"."blocks") = 'array'
		then jsonb_array_length("experience"."pages"."blocks") <= 40 and octet_length("experience"."pages"."blocks"::text) <= 65536
		else false end)
);
--> statement-breakpoint
ALTER TABLE "experience"."pages" ADD CONSTRAINT "pages_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "org"."organizations"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "experience"."pages" ADD CONSTRAINT "pages_owner_fk" FOREIGN KEY ("organization_id","owner_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "pages_one_home_idx" ON "experience"."pages" USING btree ("organization_id","owner_membership_id") WHERE "experience"."pages"."kind" = 'home';
--> statement-breakpoint
CREATE INDEX "pages_owner_idx" ON "experience"."pages" USING btree ("organization_id","owner_membership_id");
--> statement-breakpoint
CREATE INDEX "pages_company_idx" ON "experience"."pages" USING btree ("organization_id","updated_at") WHERE "experience"."pages"."visibility" = 'company';
--> statement-breakpoint

ALTER TABLE experience.pages ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE experience.pages FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON experience.pages TO ensemus_app;
--> statement-breakpoint
-- Not the owner, the kind or the ID: a page can never be handed to, or taken by, someone else.
GRANT UPDATE (title, visibility, blocks, version, updated_at) ON experience.pages TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON experience.pages TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY page_read ON experience.pages AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_person()
    AND (owner_membership_id = app.current_membership_id() OR visibility = 'company'));
--> statement-breakpoint
CREATE POLICY page_birth ON experience.pages AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND owner_membership_id = app.current_membership_id()
    AND version = 1);
--> statement-breakpoint
CREATE POLICY page_change ON experience.pages AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_person() AND owner_membership_id = app.current_membership_id())
  WITH CHECK (app.is_active_web_person() AND owner_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY page_removal ON experience.pages AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_active_web_person() AND owner_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY agent_none ON experience.pages AS RESTRICTIVE TO ensemus_agent
  USING (false) WITH CHECK (false);
--> statement-breakpoint

CREATE FUNCTION experience.guard_page_change() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'experience.pages'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'PAGE_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  -- One change at a time, so a save made over something newer is refused and not lost.
  IF NEW.version <> OLD.version + 1 THEN
    RAISE EXCEPTION 'PAGE_VERSION_INVALID' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION experience.guard_page_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER pages_00_guard BEFORE UPDATE ON experience.pages
  FOR EACH ROW EXECUTE FUNCTION experience.guard_page_change();
--> statement-breakpoint

-- The eraser, the counts-only erasure projection and restore admission (0900).
SELECT lifecycle.adopt_erasable_tables(ARRAY['experience.pages']);
--> statement-breakpoint
DO $$ BEGIN
  IF has_column_privilege('ensemus_app', 'experience.pages', 'owner_membership_id', 'UPDATE')
    OR has_column_privilege('ensemus_app', 'experience.pages', 'kind', 'UPDATE')
    OR has_column_privilege('ensemus_app', 'experience.pages', 'organization_id', 'UPDATE')
    OR has_column_privilege('ensemus_eraser', 'experience.pages', 'blocks', 'SELECT')
    OR has_column_privilege('ensemus_eraser', 'experience.pages', 'title', 'SELECT') THEN
    RAISE EXCEPTION 'OWN_PAGES_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $$;
