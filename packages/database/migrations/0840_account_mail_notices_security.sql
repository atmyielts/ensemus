-- FLAGGED FOR HUMAN SECURITY REVIEW
-- RC2 security review, findings 1, 2 and 5. Not yet reviewed by a person. Three changes to account mail:
--
-- 1. `email_changed` tells the address an account has just left. It carries no link, like `password_changed`.
-- 2. Every kind is counted on its own, per address and hour. 0571 counted them together, so five password
--    reset requests, which anyone can make for any address, kept back the notice that a password had changed.
-- 3. `identity.account_is_in_company` answers one yes or no to the auth role, so that holding a mailbox is
--    not enough to strip a second factor or a company sign-in from somebody who is already in a company.

ALTER TABLE platform.account_mail_outbox DROP CONSTRAINT account_mail_outbox_kind;
--> statement-breakpoint
ALTER TABLE platform.account_mail_outbox ADD CONSTRAINT account_mail_outbox_kind CHECK (kind in ('password_reset','email_verification','email_change_confirm','email_change_verify','password_changed','email_changed'));
--> statement-breakpoint

-- 0571's function, with the three marked differences and nothing else.
CREATE OR REPLACE FUNCTION platform.check_new_account_mail() RETURNS trigger
  LANGUAGE plpgsql SET search_path=pg_catalog AS $$
DECLARE
  owner_address text;
  recent integer;
  code text;
  -- Tell someone what happened to their account. Nobody can ask for one, so nothing a stranger does to
  -- the public forms may use up their allowance.
  notice constant boolean := NEW.kind IN ('password_changed','email_changed');
BEGIN
  IF TG_RELID<>'platform.account_mail_outbox'::regclass OR TG_OP<>'INSERT' THEN
    RAISE EXCEPTION 'MAIL_GUARD_TARGET_INVALID' USING ERRCODE='42501';END IF;
  IF session_user<>'ensemus_auth' OR current_user<>'ensemus_auth' THEN
    RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  IF NEW.status<>'queued' OR NEW.attempts<>0 OR NEW.claimed_at IS NOT NULL OR NEW.last_code IS NOT NULL
    OR NEW.provider_status IS NOT NULL OR NEW.message_id IS NOT NULL OR NEW.sent_at IS NOT NULL
    OR NEW.recipient_address IS NULL THEN
    RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  NEW.created_at := now();
  NEW.updated_at := now();
  NEW.next_attempt_at := now();
  NEW.send_before := now() + CASE NEW.kind WHEN 'password_reset' THEN interval '30 minutes' ELSE interval '24 hours' END;
  NEW.recipient_address := lower(btrim(NEW.recipient_address));
  NEW.recipient_sha256 := encode(sha256(convert_to(NEW.recipient_address,'UTF8')),'hex');

  SELECT lower(u.email) INTO owner_address FROM identity.users u WHERE u.id=NEW.recipient_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  -- Two kinds go to an address the account does not have: the one it is moving to, and the one it just left.
  IF (NEW.kind IN ('email_change_verify','email_changed')) = (owner_address=NEW.recipient_address) THEN
    RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;
  IF notice <> (NEW.link_ciphertext IS NULL) THEN
    RAISE EXCEPTION 'MAIL_INVALID_START' USING ERRCODE='EN571';END IF;

  -- One queue at a time per address, so two requests at once cannot both slip under the limit.
  PERFORM pg_advisory_xact_lock(hashtextextended('account_mail:'||NEW.recipient_sha256, 0));
  IF NEW.kind='password_reset' AND NOT EXISTS (
    SELECT 1 FROM identity.accounts a WHERE a.user_id=NEW.recipient_user_id AND a.provider_id='credential') THEN
    code := 'NO_PASSWORD_ACCOUNT';
  ELSE
    SELECT count(*) INTO recent FROM platform.account_mail_outbox m
     WHERE m.recipient_sha256=NEW.recipient_sha256 AND m.kind=NEW.kind
       AND m.created_at>now()-interval '1 hour' AND m.status<>'suppressed';
    IF recent >= (CASE WHEN notice THEN 20 ELSE 5 END) THEN code := 'RATE_LIMITED';END IF;
  END IF;
  IF code IS NOT NULL THEN
    NEW.status := 'suppressed';
    NEW.last_code := code;
    NEW.recipient_address := NULL;
    NEW.link_key_id := NULL;
    NEW.link_wrapped_key := NULL;
    NEW.link_iv := NULL;
    NEW.link_ciphertext := NULL;
    NEW.link_auth_tag := NULL;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint

-- The auth role reads nothing about any company (ADR-024 D4), and still does not: it learns whether one
-- person it already knows belongs to any, and not which. Set only inside the function below.
CREATE POLICY account_company_probe ON org.memberships FOR SELECT TO ensemus_migrator
  USING (session_user='ensemus_auth' AND user_id::text=current_setting('identity.company_probe_user',true));
--> statement-breakpoint
CREATE FUNCTION identity.account_is_in_company(p_user uuid) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE
  previous text := current_setting('identity.company_probe_user', true);
  found_one boolean;
BEGIN
  IF current_user<>'ensemus_migrator' OR session_user<>'ensemus_auth' OR p_user IS NULL THEN
    RAISE EXCEPTION 'ACCOUNT_COMPANY_PROBE_REFUSED' USING ERRCODE='42501';END IF;
  PERFORM set_config('identity.company_probe_user', p_user::text, true);
  SELECT EXISTS (SELECT 1 FROM org.memberships m WHERE m.user_id=p_user) INTO found_one;
  PERFORM set_config('identity.company_probe_user', coalesce(previous, ''), true);
  RETURN found_one;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('identity.company_probe_user', coalesce(previous, ''), true);
  RAISE;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION identity.account_is_in_company(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION identity.account_is_in_company(uuid) TO ensemus_auth;
