import type { SavedWorkView } from '@ensemus/application/saved-views';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { bulkWorkHref, savedQueryOf, savedViewHref } from '@/lib/saved-view-query';
import { isFiltered, type WorkListAddress } from '@/lib/work-list-address';
import { removeSavedViewAction, saveWorkViewAction } from '@/server/saved-view-actions';
import { type Text } from '@/lib/text';

/**
 * Below the list: the person's own saved filters, a way to save this one, and the way to change several of
 * these at once (ADR-045). Nothing above it moves.
 */
export function SavedViews({
  t,
  organizationId,
  address,
  views,
  hasWork,
}: {
  t: Text;
  organizationId: string;
  address: WorkListAddress;
  views: readonly SavedWorkView[];
  hasWork: boolean;
}) {
  const base = `/o/${organizationId}`;
  const current = savedQueryOf(address);
  // A board or a calendar is worth keeping with no filter at all. The plain list is one press away already.
  const canSave =
    (isFiltered(address) || address.view !== 'list') &&
    !views.some((view) => view.query === current);
  return (
    <section className="card fields gap-above-large" aria-labelledby="saved-views-heading">
      <h2 id="saved-views-heading">{t('Saved filters')}</h2>
      {views.length > 0 ? (
        <ul className="grid gap-2">
          {views.map((view) => (
            <li key={view.id} className="flex flex-wrap items-center gap-3">
              <Link
                href={savedViewHref(base, view.query)}
                aria-current={view.query === current ? 'page' : undefined}
              >
                {view.name}
              </Link>
              <ConfirmForm
                action={removeSavedViewAction.bind(null, organizationId)}
                fields={<input type="hidden" name="id" value={view.id} />}
                summary={t('Remove')}
                summaryLabel={t('Remove the saved filter {name}', { name: view.name })}
                consequence={t('Only the saved filter goes. The work it found stays as it is.')}
                confirmLabel={t('Remove it')}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">
          {t('Filter the list, then save it here under a name to come back to it in one step.')}
        </p>
      )}
      {canSave && (
        <form
          action={saveWorkViewAction.bind(null, organizationId)}
          className="flex min-w-0 flex-wrap items-end gap-3"
        >
          <input type="hidden" name="query" value={current} />
          <Label className="min-w-40 grow">
            {t('Save this filter as')}
            <Input className="h-10" name="name" required maxLength={60} />
          </Label>
          <SubmitButton className="secondary" working={t('Saving')}>
            {t('Save filter')}
          </SubmitButton>
        </form>
      )}
      {hasWork && address.view === 'list' && (
        <p>
          <Link href={bulkWorkHref(base, address)}>{t('Change several of these at once')}</Link>
        </p>
      )}
    </section>
  );
}
