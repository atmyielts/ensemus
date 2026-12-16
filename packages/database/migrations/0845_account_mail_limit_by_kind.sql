-- FLAGGED FOR HUMAN SECURITY REVIEW
-- RC2 integration. Not yet reviewed by a person. 0840 counts each kind of account mail on its own, and its
-- check runs as the auth role, which 0571 let read four columns of the queue and not `kind`. Every password
-- reset and confirmation was therefore refused with "permission denied". This adds that one column, which
-- names a kind of message and nothing about who it went to or what it said.
GRANT SELECT (kind) ON platform.account_mail_outbox TO ensemus_auth;
