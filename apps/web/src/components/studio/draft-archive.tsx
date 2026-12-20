import { SubmitButton } from '@/components/submit-button';
import { ENGLISH, type Text } from '@/lib/text';
import { archiveDraftAction, restoreDraftAction } from '@/server/draft-actions';

/** Puts a draft away, or brings it back. Neither loses anything, so one press is enough and says what it does. */
export function DraftArchive({
  organizationId,
  kind,
  draft,
  t = ENGLISH,
}: {
  organizationId: string;
  kind: 'agent' | 'workflow';
  draft: { id: string; version: number; status: string };
  t?: Text;
}) {
  const archived = draft.status === 'archived';
  return (
    <form className="divided" action={archived ? restoreDraftAction : archiveDraftAction}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="draftId" value={draft.id} />
      <input type="hidden" name="version" value={draft.version} />
      <SubmitButton className="secondary" working={t(archived ? 'Bringing it back' : 'Archiving')}>
        {t(archived ? 'Bring it back' : 'Archive this draft')}
      </SubmitButton>
      <p className="muted gap-above-small">
        <small>
          {t(
            archived
              ? 'It returns to your current drafts, ready to edit. It needs a new review before it can be published.'
              : 'It leaves the list, and an open review of it closes. Anything already published goes on working, and you can bring it back.',
          )}
        </small>
      </p>
    </form>
  );
}
