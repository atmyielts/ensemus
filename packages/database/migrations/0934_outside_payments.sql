-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-076. An operator may record a payment that came by another road, such as a bank transfer. It moves no
-- money. Until now a payment could succeed only on a payment company's word, so such an invoice stayed
-- unpaid and went through collections.
--
-- Who may do what, in the way 0831 splits it:
--   ensemus_operator   states one payment: this organization, this invoice, this reference, this amount, this
--                      currency and this date. It cannot write a payment or an invoice.
--   ensemus_app        marks that payment succeeded, within ten minutes, and only with exactly those facts.
--                      Without a statement it is refused, as before. It cannot make, read or reuse one.
-- Both records go in billing.operator_actions, 0500's append-only list, so there is no new table. They hold
-- digests, the payment's ID and the operator's own reference, and no amount, name or bank reference:
--   payment.outside_stated     statement:<digest of the facts>
--   payment.outside_recorded   reference:<digest of the reference>:payment:<the payment's ID>

-- Only the trigger below sets this marker, to the one record it is about to read.
CREATE POLICY outside_payment_read ON billing.operator_actions FOR SELECT TO ensemus_migrator
  USING (action = 'payment.outside_stated'
    AND target_ref = current_setting('billing.outside_statement', true));
--> statement-breakpoint
CREATE POLICY outside_payment_write ON billing.operator_actions FOR INSERT TO ensemus_migrator
  WITH CHECK (action IN ('payment.outside_stated', 'payment.outside_recorded'));
--> statement-breakpoint
-- One reference settles one invoice, for every customer together, whoever types it and whenever.
CREATE UNIQUE INDEX operator_actions_outside_reference ON billing.operator_actions (split_part(target_ref, ':', 2))
  WHERE action = 'payment.outside_recorded';
--> statement-breakpoint

-- The same reference typed with other spaces or other capitals is the same reference.
CREATE FUNCTION billing.outside_reference_digest(p_reference text) RETURNS text
  LANGUAGE sql STABLE SET search_path = pg_catalog
  AS $$ SELECT encode(sha256(convert_to(upper(regexp_replace(p_reference, '\s+', '', 'g')), 'UTF8')), 'hex') $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.outside_reference_digest(text) FROM PUBLIC;
--> statement-breakpoint
CREATE FUNCTION billing.outside_payment_digest(p_org uuid, p_invoice uuid, p_reference text, p_amount bigint,
  p_currency text, p_received_on date) RETURNS text
  LANGUAGE sql STABLE SET search_path = pg_catalog
  AS $$ SELECT encode(sha256(convert_to(jsonb_build_array('ensemus.outside-payment/v1', p_org, p_invoice,
    billing.outside_reference_digest(p_reference), p_amount::text, p_currency,
    to_char(p_received_on, 'YYYY-MM-DD'))::text, 'UTF8')), 'hex') $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.outside_payment_digest(uuid, uuid, text, bigint, text, date) FROM PUBLIC;
--> statement-breakpoint

-- The operator's half. The grant below is what says who may state a payment: that one role, which cannot log
-- in until an operator allows it, and which no other role is a member of.
CREATE FUNCTION billing.state_outside_payment(p_org uuid, p_invoice uuid, p_reference text, p_amount bigint,
  p_currency text, p_received_on date, p_operator_ref text) RETURNS void
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF p_org IS NULL OR p_invoice IS NULL OR coalesce(p_amount, 0) <= 0 OR coalesce(p_currency, '') !~ '^[A-Z]{3}$'
    OR p_received_on IS NULL OR length(btrim(coalesce(p_reference, ''))) NOT BETWEEN 1 AND 200
    OR length(btrim(coalesce(p_operator_ref, ''))) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'OUTSIDE_PAYMENT_INVALID' USING ERRCODE = '22023'; END IF;
  PERFORM app.assert_restore_admitted();
  INSERT INTO billing.operator_actions (action, target_ref, operator_ref)
    VALUES ('payment.outside_stated', 'statement:' || billing.outside_payment_digest(p_org, p_invoice,
      p_reference, p_amount, p_currency, p_received_on), p_operator_ref);
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.state_outside_payment(uuid, uuid, text, bigint, text, date, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION billing.state_outside_payment(uuid, uuid, text, bigint, text, date, text) TO ensemus_operator;
--> statement-breakpoint

-- The application's half, at the moment an outside payment is marked succeeded. It reads the facts from that
-- payment itself, so nothing can be claimed beside it. `settled_at` is the date the money came, at midnight UTC.
CREATE FUNCTION billing.use_outside_statement() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  previous text := current_setting('billing.outside_statement', true);
  reference text;
BEGIN
  IF TG_RELID <> 'billing.payments'::regclass OR NOT app.is_web_login()
    OR app.current_actor_type() IS DISTINCT FROM 'service'
    OR NEW.organization_id IS DISTINCT FROM app.current_organization_id()
    OR NEW.processor_payment_ref IS NULL OR NEW.settled_at IS NULL THEN
    RAISE EXCEPTION 'PAYMENT_NO_EVIDENCE' USING ERRCODE = 'EN803'; END IF;
  PERFORM app.assert_restore_admitted();
  PERFORM set_config('billing.outside_statement', 'statement:' || billing.outside_payment_digest(
    NEW.organization_id, NEW.invoice_id, NEW.processor_payment_ref, NEW.amount_micros, NEW.currency,
    (NEW.settled_at AT TIME ZONE 'UTC')::date), true);
  SELECT a.operator_ref INTO reference FROM billing.operator_actions a
    WHERE a.action = 'payment.outside_stated'
      AND a.target_ref = current_setting('billing.outside_statement', true)
      AND a.occurred_at > clock_timestamp() - interval '10 minutes'
    ORDER BY a.occurred_at DESC LIMIT 1;
  PERFORM set_config('billing.outside_statement', coalesce(previous, ''), true);
  IF reference IS NULL THEN
    RAISE EXCEPTION 'PAYMENT_NO_EVIDENCE' USING ERRCODE = 'EN803'; END IF;
  INSERT INTO billing.operator_actions (action, target_ref, operator_ref)
    VALUES ('payment.outside_recorded', 'reference:' || billing.outside_reference_digest(NEW.processor_payment_ref)
      || ':payment:' || NEW.id::text, reference);
  RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION billing.use_outside_statement() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER payments_outside_statement BEFORE UPDATE ON billing.payments FOR EACH ROW
  WHEN (NEW.processor = 'outside' AND NEW.status = 'succeeded' AND OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION billing.use_outside_statement();
--> statement-breakpoint

-- The guard that asks for a payment company's word gains one case: an outside payment, whose proof the
-- trigger above demands in the same statement. It is the installed text with one anchored addition, so
-- 0580's and 0735's changes stay. A guard that no longer reads as expected stops this migration.
DO $outer$
DECLARE
  definition text := pg_get_functiondef('billing.check_payment_change()'::regprocedure);
  anchor text := 'AND checkout.currency = NEW.currency AND checkout.processor = NEW.processor)';
BEGIN
  IF current_user <> 'ensemus_migrator' OR session_user <> 'ensemus_migrator' THEN
    RAISE EXCEPTION 'OUTSIDE_PAYMENT_MIGRATION_OWNER_REQUIRED' USING ERRCODE = '42501'; END IF;
  IF (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1
    OR position('IF evidence IS NOT TRUE THEN' in definition) = 0 THEN
    RAISE EXCEPTION 'PAYMENT_SUCCESS_GUARD_UNEXPECTED' USING ERRCODE = '55000'; END IF;
  EXECUTE replace(definition, anchor, anchor || ' OR NEW.processor = ''outside''');
  -- Without its trigger that case would be no guard at all, and nobody may turn a payment into an outside one.
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'billing.payments'::regclass
      AND tgname = 'payments_outside_statement' AND tgenabled = 'O')
    OR has_column_privilege('ensemus_app', 'billing.payments', 'processor', 'UPDATE')
    OR has_function_privilege('ensemus_app', 'billing.state_outside_payment(uuid,uuid,text,bigint,text,date,text)', 'EXECUTE')
    OR has_table_privilege('ensemus_app', 'billing.operator_actions', 'INSERT') THEN
    RAISE EXCEPTION 'OUTSIDE_PAYMENT_POSTCONDITION' USING ERRCODE = '42501'; END IF;
END $outer$;
