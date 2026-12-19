import type { SavedWorkView } from '@ensemus/application/saved-views';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { bulkWorkHref, savedQueryOf, savedViewHref } from '@/lib/saved-view-query';
import { isFiltered, type WorkListAddress } from '@/lib/work-list-address';
import { removeSavedViewAction, saveWorkViewAction } from '@/server/saved-view-actions';

/**
 * Below the list: the person's own saved filters, a way to save this one, and the way to change several of
 * these at once (ADR-045). Nothing above it moves.
 */
export function SavedViews({
  organizationId,
  address,
  views,
  hasWork,
}: {
  organizationId: string;
  address: WorkListAddress;
  views: readonly SavedWorkView[];
  hasWork: boolean;
}) {
  const base = `/o/${organizationId}`;
  const current = savedQueryOf(address);
  const canSave = isFiltered(address) && !views.some((view) => view.query === current);
  return (
    <section className="card fields gap-above-large" aria-labelledby="saved-views-heading">
      <h2 id="saved-views-heading">Saved filters</h2>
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
                summary="Remove"
                summaryLabel={`Remove the saved filter ${view.name}`}
                consequence="Only the saved filter goes. The work it found stays as it is."
                confirmLabel="Remove it"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">
          Filter the list, then save it here under a name to come back to it in one step.
        </p>
      )}
      {canSave && (
        <form
          action={saveWorkViewAction.bind(null, organizationId)}
          className="flex min-w-0 flex-wrap items-end gap-3"
        >
          <input type="hidden" name="query" value={current} />
          <Label className="min-w-40 grow">
            Save this filter as
            <Input className="h-10" name="name" required maxLength={60} />
          </Label>
          <SubmitButton className="secondary" working="Saving">
            Save filter
          </SubmitButton>
        </form>
      )}
      {hasWork && address.view === 'list' && (
        <p>
          <Link href={bulkWorkHref(base, address)}>Change several of these at once</Link>
        </p>
      )}
    </section>
  );
}
