-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-063. A person's own daily or weekly digest, by email or to one of their own linked Telegram chats.
--   ensemus_app (web)    a person makes, changes and removes only their own.
--   ensemus_worker       the platform worker reads them and moves each one's next time on after sending.
--   ensemus_agent        nothing at all.
CREATE TABLE "work"."digest_subscriptions" (
	"organization_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"channel" text NOT NULL,
	"alert_channel_id" uuid,
	"frequency" text NOT NULL,
	"local_hour" integer NOT NULL,
	"weekday" integer,
	"time_zone" text NOT NULL,
	"next_due_at" timestamp with time zone NOT NULL,
	"last_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "digest_subscriptions_pk" PRIMARY KEY("organization_id","membership_id","channel"),
	CONSTRAINT "digest_subscriptions_check" CHECK ("work"."digest_subscriptions"."channel" in ('email','telegram')
		and ("work"."digest_subscriptions"."channel" = 'telegram') = ("work"."digest_subscriptions"."alert_channel_id" is not null)
		and "work"."digest_subscriptions"."frequency" in ('daily','weekly')
		and "work"."digest_subscriptions"."local_hour" between 0 and 23
		and ("work"."digest_subscriptions"."frequency" = 'weekly') = ("work"."digest_subscriptions"."weekday" is not null)
		and ("work"."digest_subscriptions"."weekday" is null or "work"."digest_subscriptions"."weekday" between 1 and 7)
		and char_length("work"."digest_subscriptions"."time_zone") between 1 and 64)
);
--> statement-breakpoint
ALTER TABLE "work"."digest_subscriptions" ADD CONSTRAINT "digest_subscriptions_person_fk" FOREIGN KEY ("organization_id","membership_id") REFERENCES "org"."memberships"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "work"."digest_subscriptions" ADD CONSTRAINT "digest_subscriptions_channel_fk" FOREIGN KEY ("organization_id","alert_channel_id") REFERENCES "platform"."alert_channels"("organization_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "digest_subscriptions_due_idx" ON "work"."digest_subscriptions" USING btree ("organization_id","next_due_at");
--> statement-breakpoint
ALTER TABLE work.digest_subscriptions ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE work.digest_subscriptions FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT SELECT, INSERT, DELETE ON work.digest_subscriptions TO ensemus_app;
--> statement-breakpoint
GRANT UPDATE (alert_channel_id, frequency, local_hour, weekday, time_zone, next_due_at, last_sent_at) ON work.digest_subscriptions TO ensemus_app;
--> statement-breakpoint
CREATE POLICY tenant_scoped ON work.digest_subscriptions TO ensemus_app
  USING (organization_id = app.current_organization_id())
  WITH CHECK (organization_id = app.current_organization_id());
--> statement-breakpoint
CREATE POLICY digest_own ON work.digest_subscriptions AS RESTRICTIVE TO ensemus_app
  USING (app.is_platform_worker()
    OR (app.is_active_web_person() AND membership_id = app.current_membership_id()))
  WITH CHECK (app.is_platform_worker()
    OR (app.is_active_web_person() AND membership_id = app.current_membership_id()
      AND (alert_channel_id IS NULL OR EXISTS (SELECT 1 FROM platform.alert_channels c
        WHERE c.organization_id = digest_subscriptions.organization_id AND c.id = digest_subscriptions.alert_channel_id
          AND c.membership_id = digest_subscriptions.membership_id AND c.kind = 'telegram' AND c.status = 'active'))));
--> statement-breakpoint
CREATE POLICY worker_no_birth ON work.digest_subscriptions AS RESTRICTIVE FOR INSERT TO ensemus_app
  WITH CHECK (app.is_active_web_person());
--> statement-breakpoint
CREATE POLICY agent_none ON work.digest_subscriptions AS RESTRICTIVE TO ensemus_agent USING (false) WITH CHECK (false);
--> statement-breakpoint
CREATE FUNCTION work.guard_digest_subscription() RETURNS trigger
  LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
  IF TG_RELID <> 'work.digest_subscriptions'::regclass OR TG_OP <> 'UPDATE' THEN
    RAISE EXCEPTION 'DIGEST_GUARD_TARGET_INVALID' USING ERRCODE = '42501'; END IF;
  -- The worker only moves the times on.
  IF session_user = 'ensemus_worker' AND (to_jsonb(NEW) - ARRAY['next_due_at','last_sent_at'])
      IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['next_due_at','last_sent_at']) THEN
    RAISE EXCEPTION 'DIGEST_WORKER_MOVE_INVALID' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION work.guard_digest_subscription() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER digest_subscriptions_00_guard BEFORE UPDATE ON work.digest_subscriptions
  FOR EACH ROW EXECUTE FUNCTION work.guard_digest_subscription();
--> statement-breakpoint
SELECT lifecycle.adopt_erasable_tables(ARRAY['work.digest_subscriptions']);
