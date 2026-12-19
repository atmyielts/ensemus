-- FLAGGED FOR HUMAN SECURITY REVIEW
-- ADR-069. Postgres allows at most 255 repeats in a pattern, and 0912 asked for 500, so every save of a
-- company's payment settings failed. This states the same rule, an https address of at most 500 characters
-- after the scheme with no space or semicolon, in a form Postgres can check. Nothing else changes.
ALTER TABLE "work"."payment_link_settings" DROP CONSTRAINT "payment_link_settings_check";
--> statement-breakpoint
ALTER TABLE "work"."payment_link_settings" ADD CONSTRAINT "payment_link_settings_check" CHECK (
	("payme_merchant_id" is null or "payme_merchant_id" ~ '^[A-Za-z0-9]{1,64}$')
	and ("click_service_id" is null or "click_service_id" ~ '^[0-9]{1,20}$')
	and ("click_merchant_id" is null or "click_merchant_id" ~ '^[0-9]{1,20}$')
	and ("click_service_id" is null) = ("click_merchant_id" is null)
	and "return_url" ~ '^https://[^\s;]+$' and char_length("return_url") <= 508);
