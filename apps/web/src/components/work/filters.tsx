import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { WORK_STATES } from '@ensemus/domain/work-unit';
import Link from 'next/link';
import {
  isFiltered,
  workListHref,
  type WorkListAddress,
  type WorkSortChoice,
} from '@/lib/work-list-address';
import { WORK_STATUS_LABEL } from '@/lib/work-view';
import { phrases, type Text } from '@/lib/text';

const VIEW_WORDS = phrases({
  list: 'List',
  board: 'Board',
  calendar: 'Calendar',
});
const SORT_WORDS: Record<WorkSortChoice, string> = phrases({
  newest: 'Newest first',
  due: 'Due soonest',
  status: 'Status',
});

/** The three ways to see the same work. Each link keeps the filters, and each has an address of its own. */
export function WorkViewTabs({
  t,
  base,
  address,
}: {
  t: Text;
  base: string;
  address: WorkListAddress;
}) {
  return (
    <nav
      className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1"
      aria-label={t('Ways to see this work')}
    >
      {(['list', 'board', 'calendar'] as const).map((view) => (
        <Link
          key={view}
          className="inline-flex min-h-8 items-center rounded-md px-3 text-sm text-muted-foreground no-underline hover:text-foreground aria-[current]:bg-card aria-[current]:text-foreground aria-[current]:shadow-sm max-[767px]:min-h-11"
          href={workListHref(base, address, { view })}
          aria-current={address.view === view ? 'page' : undefined}
        >
          {t(VIEW_WORDS[view])}
        </Link>
      ))}
    </nav>
  );
}

/** An ordinary GET form, so the choices land in the address with or without JavaScript. */
export function WorkFilters({
  t,
  base,
  address,
  people,
  clients,
  projects,
}: {
  t: Text;
  base: string;
  address: WorkListAddress;
  people: readonly { id: string; name: string }[];
  clients: readonly { id: string; name: string }[];
  projects: readonly { id: string; name: string }[];
}) {
  return (
    // Keyed by what it filters, so following a link refills the fields from the new address.
    <form
      key={workListHref(base, address)}
      className="flex min-w-0 flex-wrap items-end gap-3 border-b py-3"
      method="get"
      action={`${base}/work`}
      aria-label={t('Filter work')}
    >
      <input type="hidden" name="view" value={address.view} />
      {address.month && <input type="hidden" name="month" value={address.month} />}
      <Label className="min-w-40 grow">
        {t('Title contains')}
        <Input
          className="h-10"
          name="q"
          type="search"
          maxLength={200}
          defaultValue={address.q ?? ''}
        />
      </Label>
      <Label className="w-40">
        {t('Owner', undefined, 'responsible')}
        <NativeSelect name="owner" defaultValue={address.owner ?? ''}>
          <option value="me">{t('Mine')}</option>
          <option value="">{t('Everyone')}</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <Label className="w-40" htmlFor="work-status">
        {t('Status')}
        <NativeSelect id="work-status" name="status" defaultValue={address.status ?? ''}>
          <option value="">{t('All statuses')}</option>
          {WORK_STATES.map((state) => (
            <option key={state} value={state}>
              {t(WORK_STATUS_LABEL[state])}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <Label className="w-36">
        {t('Due')}
        <NativeSelect name="due" defaultValue={address.due ?? ''}>
          <option value="">{t('Any time')}</option>
          <option value="overdue">{t('Overdue')}</option>
          <option value="week">{t('This week')}</option>
        </NativeSelect>
      </Label>
      {clients.length > 0 && (
        <Label className="w-40">
          {t('Client')}
          <NativeSelect name="client" defaultValue={address.client ?? ''}>
            <option value="">{t('All clients')}</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </NativeSelect>
        </Label>
      )}
      {projects.length > 0 && (
        <Label className="w-40">
          {t('Project')}
          <NativeSelect name="project" defaultValue={address.project ?? ''}>
            <option value="">{t('All projects')}</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </NativeSelect>
        </Label>
      )}
      {address.view === 'list' && (
        <Label className="w-36">
          {t('Sort by')}
          <NativeSelect name="sort" defaultValue={address.sort}>
            {Object.entries(SORT_WORDS).map(([value, words]) => (
              <option key={value} value={value}>
                {t(words)}
              </option>
            ))}
          </NativeSelect>
        </Label>
      )}
      <Button className="min-h-11" variant="outline" type="submit">
        {t('Filter')}
      </Button>
      {isFiltered(address) && (
        <Link
          className="inline-flex min-h-11 items-center"
          href={workListHref(base, { view: address.view, sort: address.sort })}
        >
          {t('Clear filters')}
        </Link>
      )}
    </form>
  );
}
