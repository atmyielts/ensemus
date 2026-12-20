-- FLAGGED FOR HUMAN SECURITY REVIEW
-- RC2 security review, finding 4. Not yet reviewed by a person.
-- A yes is to the notice that was shown. 0601 counted any yes, so an organization could change what it told
-- people and keep using meetings they had agreed to on other terms. Now only a yes to the notice in force
-- counts, and everything 0601 and 0759 hold to this function (storing notes, starting and finishing a run,
-- keeping what it produced, deciding a proposal) waits until everyone has agreed again. Nothing stored is
-- removed: someone who does not agree withdraws, which removes it (ADR-033 D5).
-- Still runs as the caller, so row-level security confines it to the bound tenant. No settings row, or no
-- notice, means no consent.
CREATE OR REPLACE FUNCTION meetings.consent_complete(org uuid, meeting uuid) RETURNS boolean
  LANGUAGE sql STABLE
  AS $$
  SELECT EXISTS (
           SELECT 1 FROM meetings.participants p
            WHERE p.organization_id = org AND p.meeting_id = meeting)
     AND NOT EXISTS (
           SELECT 1 FROM meetings.participants p
            WHERE p.organization_id = org AND p.meeting_id = meeting
              AND NOT coalesce((SELECT c.decision = 'granted' AND c.notice_ref = s.notice_ref
                                  FROM meetings.consent_records c
                                  LEFT JOIN meetings.settings s ON s.organization_id = c.organization_id
                                 WHERE c.organization_id = org AND c.participant_id = p.id
                                 ORDER BY c.seq DESC LIMIT 1), false))
$$;
