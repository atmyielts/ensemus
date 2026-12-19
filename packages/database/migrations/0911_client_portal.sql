-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-065. A client portal: an outside contact of one client reaches, through a secret link, only the work
-- someone explicitly shared with that client, and can comment on it.
--   portal_access    a contact's link: its SHA-256, the one client it is for, an end date, revocable.
--   portal_shares    work shared with a client, as a snapshot of its title, status and due date, which
--                    the platform worker keeps fresh and removes if the work stops being shareable.
--   portal_comments  the conversation with the client about a shared piece of work: a contact's words, or
--                    a member's reply. Never the work's internal comments.
--   ensemus_app (web)    an owner or admin, or the client's owner, makes and revokes links; anyone who may
--                        change a piece of work shares or unshares it and replies to the client.
--   (no session)         a link binds its hash; policies let that transaction read its own access, the
--                        shares for its client, and their comments, and add a comment as that contact.
--   ensemus_worker       the platform worker refreshes snapshots and notes which comments it told people of.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."portal_access" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"contact_name" text NOT NULL,
	"token_sha256" text NOT NULL,
	"created_by_membership_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "portal_access_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "portal_access_check" CHECK (char_length("work"."portal_access"."contact_name") between 1 and 120
		and "work"."portal_access"."token_sha256" ~ '^[0-9a-f]{64}$'
		and "work"."portal_access"."expires_at" <= "work"."portal_access"."created_at" + interval '180 days')
);
--> statement-breakpoint
CREATE TABLE "work"."portal_shares" (
	"organization_id" uuid NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"client_id" uuid NOT NULL,
	"title" text NOT NULL,
	"status" text NOT NULL,
	"due_at" timestamp with time zone,
	"shared_by_membership_id" uuid NOT NULL,
	"refreshed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "portal_shares_pk" PRIMARY KEY("organization_id","work_unit_id"),
	CONSTRAINT "portal_shares_check" CHECK (char_length("work"."portal_shares"."title") between 1 and 300)
);
--> statement-breakpoint
CREATE TABLE "work"."portal_comments" (
	"organization_id" uuid NOT NULL,
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"work_unit_id" uuid NOT NULL,
	"access_id" uuid,
	"author_membership_id" uuid,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"noticed_at" timestamp with time zone,
	CONSTRAINT "portal_comments_pk" PRIMARY KEY("organization_id","id"),
	CONSTRAINT "portal_comments_check" CHECK (char_length("work"."portal_comments"."body") between 1 and 2000
		and (("work"."portal_comments"."access_id" is null) <> ("work"."portal_comments"."author_membership_id" is null)))
);
--> statement-breakpoint
ALTER TABLE "work"."portal_access" ADD CONSTRAINT "portal_access_client_fk" FOREIGN KEY ("organization_id","client_id") REFERENCES "work"."clients"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."portal_access" ADD CONSTRAINT "portal_access_creator_fk" FOREIGN KEY ("organization_id","created_by_membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."portal_shares" ADD CONSTRAINT "portal_shares_work_fk" FOREIGN KEY ("organization_id","work_unit_id") REFERENCES "work"."work_units"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."portal_shares" ADD CONSTRAINT "portal_shares_client_fk" FOREIGN KEY ("organization_id","client_id") REFERENCES "work"."clients"("organization_id","id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."portal_comments" ADD CONSTRAINT "portal_comments_share_fk" FOREIGN KEY ("organization_id","work_unit_id") REFERENCES "work"."portal_shares"("organization_id","work_unit_id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "portal_access_token_idx" ON "work"."portal_access" USING btree ("token_sha256");
--> statement-breakpoint
CREATE INDEX "portal_shares_client_idx" ON "work"."portal_shares" USING btree ("organization_id","client_id");
--> statement-breakpoint
CREATE INDEX "portal_comments_work_idx" ON "work"."portal_comments" USING btree ("organization_id","work_unit_id","created_at");
--> statement-breakpoint
ALTER TABLE work.portal_access ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.portal_access FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.portal_shares ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.portal_shares FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.portal_comments ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.portal_comments FORCE ROW LEVEL SECURITY;
--> statement-breakpoint

-- The link the request bound, live: its row, or none.
CREATE FUNCTION work.portal_access_id() RETURNS uuid
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT CASE WHEN app.is_web_login() AND app.current_actor_type() = 'service'
    THEN nullif(current_setting('app.portal_access_id', true), '')::uuid END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.portal_access_id() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.portal_access_id() TO ensemus_app;
--> statement-breakpoint
CREATE FUNCTION work.portal_token_matches(p_hash text) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
  SELECT coalesce(p_hash IS NOT NULL AND app.is_web_login() AND app.current_actor_type() = 'service'
    AND p_hash = nullif(current_setting('app.portal_token_hash', true), ''), false)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.portal_token_matches(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION work.portal_token_matches(text) TO ensemus_app;
--> statement-breakpoint

-- === Links
GRANT SELECT, INSERT ON work.portal_access TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (revoked_at) ON work.portal_access TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.portal_access TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY token_lookup ON work.portal_access FOR SELECT TO ensemus_app
  USING (revoked_at IS NULL AND expires_at > now() AND work.portal_token_matches(token_sha256));
--> statement-breakpoint
CREATE POLICY access_read ON work.portal_access AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_active_web_person() OR app.is_platform_worker()
    OR (revoked_at IS NULL AND expires_at > now()
      AND (work.portal_token_matches(token_sha256) OR id = work.portal_access_id())));
--> statement-breakpoint
CREATE POLICY access_birth ON work.portal_access AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND created_by_membership_id = app.current_membership_id()
    AND revoked_at IS NULL);
--> statement-breakpoint
CREATE POLICY access_revoke ON work.portal_access AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_active_web_person() AND revoked_at IS NULL)
  WITH CHECK (app.is_active_web_person() AND revoked_at IS NOT NULL);
--> statement-breakpoint
CREATE POLICY agent_none ON work.portal_access AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === Shares
GRANT SELECT, INSERT, DELETE ON work.portal_shares TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (title, status, due_at, refreshed_at) ON work.portal_shares TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.portal_shares TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY share_read ON work.portal_shares AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (app.is_platform_worker()
    OR (app.is_active_web_person() AND knowledge.can_read_work(work_unit_id, app.current_membership_id()))
    OR EXISTS (SELECT 1 FROM work.portal_access a WHERE a.organization_id = portal_shares.organization_id
      AND a.id = work.portal_access_id() AND a.client_id = portal_shares.client_id
      AND a.revoked_at IS NULL AND a.expires_at > now()));
--> statement-breakpoint
CREATE POLICY share_birth ON work.portal_shares AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person() AND shared_by_membership_id = app.current_membership_id());
--> statement-breakpoint
CREATE POLICY share_change ON work.portal_shares AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker()) WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY share_removal ON work.portal_shares AS RESTRICTIVE FOR DELETE TO ensemus_app
  USING (app.is_platform_worker()
    OR (app.is_active_web_person() AND knowledge.can_read_work(work_unit_id, app.current_membership_id())));
--> statement-breakpoint
CREATE POLICY agent_none ON work.portal_shares AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint

-- === The conversation with the client
GRANT SELECT, INSERT ON work.portal_comments TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (noticed_at) ON work.portal_comments TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.portal_comments TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
-- Seen with its share, under the share's own rules.
CREATE POLICY comment_read ON work.portal_comments AS RESTRICTIVE FOR SELECT TO ensemus_app
  USING (EXISTS (SELECT 1 FROM work.portal_shares s WHERE s.organization_id = portal_comments.organization_id
    AND s.work_unit_id = portal_comments.work_unit_id));
--> statement-breakpoint
CREATE POLICY comment_birth ON work.portal_comments AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (noticed_at IS NULL AND EXISTS (SELECT 1 FROM work.portal_shares s
      WHERE s.organization_id = portal_comments.organization_id AND s.work_unit_id = portal_comments.work_unit_id)
    AND ((access_id IS NOT NULL AND access_id = work.portal_access_id())
      OR (app.is_active_web_person() AND author_membership_id = app.current_membership_id())));
--> statement-breakpoint
CREATE POLICY comment_noticed ON work.portal_comments AS RESTRICTIVE FOR UPDATE TO ensemus_app
  USING (app.is_platform_worker() AND noticed_at IS NULL) WITH CHECK (app.is_platform_worker());
--> statement-breakpoint
CREATE POLICY agent_none ON work.portal_comments AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.portal_comments','work.portal_shares','work.portal_access']);
