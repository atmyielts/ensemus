-- The language a person chose, kept with them (ADR-075). Until now only their browser knew it, so an email could not
-- be written in it. It is empty until they choose, and then everything stays as it was: English.
--
-- Who may do what:
--   ensemus_auth     writes it, as it writes everything else about a person (0001).
--   ensemus_mailer   reads it beside the name and the address it already reads (0571), to choose the words of a
--                    message. Both the mail and the alert worker use this role.
-- The application's own role is given nothing: a page takes its language from the browser.
ALTER TABLE identity.users ADD COLUMN language text
  CONSTRAINT users_language_known CHECK (language IN ('en', 'uz', 'ru'));
--> statement-breakpoint
GRANT SELECT (language) ON identity.users TO ensemus_mailer;
