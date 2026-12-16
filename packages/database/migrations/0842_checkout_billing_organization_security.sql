-- FLAGGED FOR HUMAN SECURITY REVIEW
-- RC2 security review, finding 7 (ADR-032 D4a). Not yet reviewed by a person.
-- A provider's callback arrives at one organization, the billing organization, and moves a checkout that
-- belongs to another. Only the connector worker's setting said which organization that is. Any company can
-- make a webhook with a key of its own choosing, so a mistake in that one check would have let a company
-- sign its own "paid". The database now knows the billing organization too, and takes a callback's word from
-- nowhere else: when the attestation is made, when it is spent, and when Payme's statement is read.

CREATE TABLE billing.checkout_billing_organization (
 singleton boolean NOT NULL DEFAULT true,
 billing_organization_id uuid NOT NULL,
 bound_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 CONSTRAINT checkout_billing_organization_pk PRIMARY KEY (singleton),
 CONSTRAINT checkout_billing_organization_one_row CHECK (singleton)
);
--> statement-breakpoint
ALTER TABLE billing.checkout_billing_organization ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE billing.checkout_billing_organization FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
-- No login reads or writes it. Only the two fixed functions below, as their owner.
REVOKE ALL ON billing.checkout_billing_organization FROM PUBLIC, ensemus_app, ensemus_agent, ensemus_secrets, ensemus_eraser, ensemus_operator, ensemus_support;
--> statement-breakpoint
CREATE POLICY billing_organization_fixed ON billing.checkout_billing_organization TO ensemus_migrator USING (true) WITH CHECK (true);
--> statement-breakpoint

-- The connector worker states its own setting each time it starts, through the login that makes the
-- attestations. That login already decides whose word an attestation carries, so this gives it nothing new,
-- and the web tier, which does not hold it, can never choose. Changing the setting and restarting the worker
-- moves it. With nothing stated, no callback counts.
CREATE FUNCTION billing.bind_checkout_billing_organization(p_organization uuid) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
 IF current_user <> 'ensemus_migrator' OR session_user <> 'ensemus_secrets' OR p_organization IS NULL THEN
  RAISE EXCEPTION 'CHECKOUT_BILLING_ORGANIZATION_REFUSED' USING ERRCODE = 'EN861'; END IF;
 INSERT INTO billing.checkout_billing_organization AS b (billing_organization_id) VALUES (p_organization)
 ON CONFLICT (singleton) DO UPDATE SET billing_organization_id = excluded.billing_organization_id, bound_at = clock_timestamp()
  WHERE b.billing_organization_id <> excluded.billing_organization_id;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.bind_checkout_billing_organization(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION billing.bind_checkout_billing_organization(uuid) TO ensemus_secrets;
--> statement-breakpoint

-- Called only by the functions below, which run as the owner.
CREATE FUNCTION billing.is_billing_organization(p_organization uuid) RETURNS boolean
 LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
 SELECT EXISTS (SELECT 1 FROM billing.checkout_billing_organization b WHERE b.billing_organization_id = p_organization)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.is_billing_organization(uuid) FROM PUBLIC;
--> statement-breakpoint

-- 0580's three functions, as 0700 left them, with the one added condition and nothing else.
CREATE OR REPLACE FUNCTION billing.attest_checkout_callback(p_delivery uuid, p_version text, p_endpoint uuid, p_connection uuid, p_signing uuid,
 p_processor text, p_body_sha text, p_request_digest text, p_action text, p_route text, p_txn_ref text, p_amount_minor bigint,
 p_currency text, p_restore uuid)
 RETURNS TABLE(token text, "expiresAt" timestamptz) LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE org_id uuid := app.current_organization_id(); issued timestamptz; expires timestamptz; opaque text;
BEGIN
 IF p_restore IS DISTINCT FROM app.current_auth_restore_generation() THEN
  RAISE EXCEPTION 'PAYMENT_RESTORE_GENERATION_CHANGED' USING ERRCODE = 'EN422'; END IF;
 IF session_user <> 'ensemus_secrets' OR org_id IS NULL OR NOT billing.is_billing_organization(org_id) OR p_processor IS NULL OR p_processor NOT IN ('paddle','payme','click')
  OR p_action IS NULL OR p_action !~ ('^' || p_processor || '\.[A-Za-z_]{1,40}$')
  OR (p_route IS NOT NULL AND p_route !~ '^[0-9a-f]{64}$') OR (p_txn_ref IS NOT NULL AND p_txn_ref !~ '^[A-Za-z0-9_]{1,128}$')
  OR (p_amount_minor IS NOT NULL AND p_amount_minor <= 0) OR (p_currency IS NOT NULL AND p_currency !~ '^[A-Z]{3}$') THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_REFUSED' USING ERRCODE = 'EN861'; END IF;
 PERFORM billing.check_payment_webhook_envelope(p_delivery, p_version, p_endpoint, p_connection, p_signing,
  'checkout_' || p_processor, p_body_sha, p_request_digest);
 issued := clock_timestamp(); expires := issued + interval '60 seconds'; opaque := encode(public.gen_random_bytes(32), 'hex');
 INSERT INTO billing.checkout_attestations(organization_id, token_sha256, source, delivery_id, processor, action, route_sha256, txn_ref,
  amount_minor, currency, restore_generation, issued_at, expires_at)
 VALUES (org_id, encode(public.digest(opaque, 'sha256'), 'hex'), 'callback', p_delivery, p_processor, p_action, p_route, p_txn_ref,
  p_amount_minor, p_currency, p_restore, issued, expires);
 RETURN QUERY SELECT opaque, expires;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION billing.apply_checkout_change(p_token text, p_session uuid, p_action text, p_to text, p_txn_ref text,
 p_provider_time_ms bigint, p_at_ms bigint, p_reason integer, p_tax_minor bigint)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE org_id uuid := app.current_organization_id(); prior_org text := current_setting('billing.checkout_org', true);
 prior_apply text := current_setting('billing.checkout_apply', true); a record; s record; now_ms bigint; allowed boolean;
BEGIN
 IF app.tier_session_user() <> 'ensemus_app' OR app.current_actor_type() IS DISTINCT FROM 'service' OR org_id IS NULL
  OR p_token IS NULL OR p_token !~ '^[0-9a-f]{64}$' OR p_at_ms IS NULL THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_REQUIRED' USING ERRCODE = 'EN861'; END IF;
 now_ms := floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint;
 IF abs(p_at_ms - now_ms) > 300000 THEN RAISE EXCEPTION 'CHECKOUT_TIME_REFUSED' USING ERRCODE = 'EN861'; END IF;
 SELECT x.* INTO a FROM billing.checkout_attestations x WHERE x.token_sha256 = encode(public.digest(p_token, 'sha256'), 'hex') FOR UPDATE;
 IF a.id IS NULL OR a.consumed_at IS NOT NULL OR a.expires_at <= clock_timestamp() OR a.action IS DISTINCT FROM p_action
  OR a.restore_generation IS DISTINCT FROM app.current_auth_restore_generation() THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_REQUIRED' USING ERRCODE = 'EN861'; END IF;
 -- A lookup speaks for the paying tenant's own checkout. A callback moves another tenant's, so it counts
 -- only when it came through the one organization whose providers Ensemus's own invoices are paid to.
 IF (a.source = 'lookup' AND a.organization_id IS DISTINCT FROM org_id)
  OR (a.source = 'callback' AND NOT billing.is_billing_organization(a.organization_id))
  OR a.source NOT IN ('lookup', 'callback') THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_REQUIRED' USING ERRCODE = 'EN861'; END IF;
 PERFORM set_config('billing.checkout_org', org_id::text, true);
 SELECT x.* INTO s FROM billing.checkout_sessions x WHERE x.organization_id = org_id AND x.id = p_session FOR UPDATE;
 IF s.id IS NULL OR s.processor IS DISTINCT FROM a.processor
  OR a.route_sha256 IS NULL OR a.route_sha256 NOT IN (s.order_route_sha256, coalesce(s.txn_route_sha256, ''),
     billing.checkout_route('txn', s.processor, coalesce(p_txn_ref, '')))
  OR (a.amount_minor IS NOT NULL AND a.amount_minor IS DISTINCT FROM s.amount_minor)
  OR (a.currency IS NOT NULL AND a.currency IS DISTINCT FROM s.currency)
  OR (a.txn_ref IS NOT NULL AND a.txn_ref IS DISTINCT FROM coalesce(s.provider_txn_ref, p_txn_ref)) THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_MISMATCH' USING ERRCODE = 'EN861'; END IF;
 allowed := CASE
  WHEN p_action = 'payme.CreateTransaction' THEN (s.state = 'open' AND p_to = 'reserved')
    OR (s.state = 'reserved' AND p_to = 'cancelled' AND p_reason = 4 AND p_at_ms - s.created_ms > 43200000)
  WHEN p_action = 'payme.PerformTransaction' THEN (s.state = 'reserved' AND p_to = 'paid')
    OR (s.state = 'reserved' AND p_to = 'cancelled' AND p_reason = 4 AND p_at_ms - s.created_ms > 43200000)
  WHEN p_action = 'payme.CancelTransaction' THEN (s.state = 'reserved' AND p_to = 'cancelled' AND p_reason IN (1,2,3,4,5,10))
    OR (s.state = 'paid' AND p_to = 'refunded' AND p_reason IN (1,2,3,4,5,10))
  WHEN p_action = 'click.prepare' THEN s.state = 'open' AND p_to = 'reserved'
  WHEN p_action = 'click.complete' THEN s.state = 'reserved' AND p_to IN ('paid','cancelled')
  WHEN p_action IN ('paddle.paid','paddle.lookup_paid') THEN s.state = 'open' AND p_to = 'paid'
   AND a.amount_minor IS NOT NULL AND a.currency IS NOT NULL
  WHEN p_action IN ('paddle.cancelled','paddle.lookup_cancelled') THEN s.state = 'open' AND p_to = 'cancelled'
  WHEN p_action = 'paddle.refunded' THEN s.state = 'paid' AND p_to = 'refunded'
  ELSE false END;
 IF allowed IS NOT TRUE OR (p_to = 'reserved' AND (p_txn_ref IS NULL OR a.txn_ref IS DISTINCT FROM p_txn_ref))
  OR (p_to <> 'reserved' AND (s.provider_txn_ref IS NULL OR a.txn_ref IS DISTINCT FROM s.provider_txn_ref))
  OR (p_tax_minor IS NOT NULL AND (s.processor <> 'paddle' OR p_to <> 'paid' OR p_tax_minor < 0 OR p_tax_minor > s.amount_minor)) THEN
  RAISE EXCEPTION 'CHECKOUT_MOVE_REFUSED' USING ERRCODE = 'EN860'; END IF;
 UPDATE billing.checkout_attestations SET consumed_at = clock_timestamp(), consumed_organization_id = org_id, consumed_session_id = s.id
  WHERE organization_id = a.organization_id AND id = a.id;
 PERFORM set_config('billing.checkout_apply', pg_current_xact_id()::text, true);
 UPDATE billing.checkout_sessions SET state = p_to, version = version + 1,
  provider_txn_ref = CASE WHEN p_to = 'reserved' THEN p_txn_ref ELSE provider_txn_ref END,
  provider_time_ms = CASE WHEN p_to = 'reserved' THEN p_provider_time_ms ELSE provider_time_ms END,
  created_ms = CASE WHEN p_to = 'reserved' THEN p_at_ms ELSE created_ms END,
  performed_ms = CASE WHEN p_to = 'paid' THEN p_at_ms ELSE performed_ms END,
  cancelled_ms = CASE WHEN p_to IN ('cancelled','refunded') THEN p_at_ms ELSE cancelled_ms END,
  cancel_reason = CASE WHEN p_to IN ('cancelled','refunded') THEN p_reason ELSE cancel_reason END,
  tax_minor = CASE WHEN p_to = 'paid' THEN p_tax_minor ELSE tax_minor END
  WHERE organization_id = org_id AND id = s.id;
 PERFORM set_config('billing.checkout_apply', coalesce(prior_apply, ''), true);
 PERFORM set_config('billing.checkout_org', coalesce(prior_org, ''), true);
 RETURN p_to;
EXCEPTION WHEN OTHERS THEN
 PERFORM set_config('billing.checkout_apply', coalesce(prior_apply, ''), true);
 PERFORM set_config('billing.checkout_org', coalesce(prior_org, ''), true); RAISE;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION billing.checkout_payme_statement(p_token text, p_from bigint, p_to bigint)
 RETURNS TABLE(id uuid, provider_txn_ref text, provider_time_ms bigint, amount_minor bigint, created_ms bigint, performed_ms bigint,
  cancelled_ms bigint, cancel_reason integer, state text)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE a record; prior text := current_setting('billing.checkout_statement', true);
BEGIN
 IF app.tier_session_user() <> 'ensemus_app' OR app.current_actor_type() IS DISTINCT FROM 'service' OR p_token IS NULL OR p_token !~ '^[0-9a-f]{64}$'
  OR p_from IS NULL OR p_to IS NULL OR p_from > p_to THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_REQUIRED' USING ERRCODE = 'EN861'; END IF;
 SELECT x.* INTO a FROM billing.checkout_attestations x WHERE x.token_sha256 = encode(public.digest(p_token, 'sha256'), 'hex') FOR UPDATE;
 IF a.id IS NULL OR a.consumed_at IS NOT NULL OR a.expires_at <= clock_timestamp() OR a.action <> 'payme.GetStatement'
  OR a.source <> 'callback' OR a.organization_id IS DISTINCT FROM app.current_organization_id()
  OR NOT billing.is_billing_organization(a.organization_id) THEN
  RAISE EXCEPTION 'CHECKOUT_ATTESTATION_REQUIRED' USING ERRCODE = 'EN861'; END IF;
 UPDATE billing.checkout_attestations SET consumed_at = clock_timestamp(), consumed_organization_id = a.organization_id
  WHERE organization_id = a.organization_id AND id = a.id;
 PERFORM set_config('billing.checkout_statement', pg_current_xact_id()::text, true);
 RETURN QUERY SELECT x.id, x.provider_txn_ref, x.provider_time_ms, x.amount_minor, x.created_ms, x.performed_ms, x.cancelled_ms,
  x.cancel_reason, x.state FROM billing.checkout_sessions x
  WHERE x.processor = 'payme' AND x.provider_txn_ref IS NOT NULL AND x.provider_time_ms BETWEEN p_from AND p_to
  ORDER BY x.provider_time_ms, x.id LIMIT 10000;
 PERFORM set_config('billing.checkout_statement', coalesce(prior, ''), true);
EXCEPTION WHEN OTHERS THEN PERFORM set_config('billing.checkout_statement', coalesce(prior, ''), true); RAISE;
END $$;
