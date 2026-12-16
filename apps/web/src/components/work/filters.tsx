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
  type WorkView,
} from '@/lib/work-list-address';
import { WORK_STATUS_LABEL } from '@/lib/work-view';

const VIEW_WORDS: Record<WorkView, string> = {
  list: 'List',
  board: 'Board',
  calendar: 'Calendar',
};
const SORT_WORDS: Record<WorkSortChoice, string> = {
  newest: 'Newest first',
  due: 'Due soonest',
  status: 'Status',
};

/** The three ways to see the same work. Each link keeps the filters, and each has an address of its own. */
export function WorkViewTabs({ base, address }: { base: string; address: WorkListAddress }) {
  return (
    <nav className="workbench-tabs" aria-label="Ways to see this work">
      {(['list', 'board', 'calendar'] as const).map((view) => (
        <Link
          key={view}
          className="workbench-tab"
          href={workListHref(base, address, { view })}
          aria-current={address.view === view ? 'page' : undefined}
        >
          {VIEW_WORDS[view]}
        </Link>
      ))}
    </nav>
  );
}

/** An ordinary GET form, so the choices land in the address with or without JavaScript. */
export function WorkFilters({
  base,
  address,
  people,
  clients,
  projects,
}: {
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
      aria-label="Filter work"
    >
      {address.view !== 'list' && <input type="hidden" name="view" value={address.view} />}
      {address.month && <input type="hidden" name="month" value={address.month} />}
      <Label className="min-w-40 grow">
        Title contains
        <Input
          className="h-10"
          name="q"
          type="search"
          maxLength={200}
          defaultValue={address.q ?? ''}
        />
      </Label>
      <Label className="w-40">
        Owner
        <NativeSelect name="owner" defaultValue={address.owner ?? ''}>
          <option value="me">Mine</option>
          <option value="">Everyone</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <Label className="w-40" htmlFor="work-status">
        Status
        <NativeSelect id="work-status" name="status" defaultValue={address.status ?? ''}>
          <option value="">All statuses</option>
          {WORK_STATES.map((state) => (
            <option key={state} value={state}>
              {WORK_STATUS_LABEL[state]}
            </option>
          ))}
        </NativeSelect>
      </Label>
      <Label className="w-36">
        Due
        <NativeSelect name="due" defaultValue={address.due ?? ''}>
          <option value="">Any time</option>
          <option value="overdue">Overdue</option>
          <option value="week">This week</option>
        </NativeSelect>
      </Label>
      {clients.length > 0 && (
        <Label className="w-40">
          Client
          <NativeSelect name="client" defaultValue={address.client ?? ''}>
            <option value="">All clients</option>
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
          Project
          <NativeSelect name="project" defaultValue={address.project ?? ''}>
            <option value="">All projects</option>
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
          Sort by
          <NativeSelect name="sort" defaultValue={address.sort}>
            {Object.entries(SORT_WORDS).map(([value, words]) => (
              <option key={value} value={value}>
                {words}
              </option>
            ))}
          </NativeSelect>
        </Label>
      )}
      <Button className="min-h-11" variant="outline" type="submit">
        Filter
      </Button>
      {isFiltered(address) && (
        <Link
          className="inline-flex min-h-11 items-center"
          href={workListHref(base, { view: address.view, sort: address.sort })}
        >
          Clear filters
        </Link>
      )}
    </form>
  );
}
