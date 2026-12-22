import { listWorkUnits } from '@ensemus/application';
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import type { Text } from '@/lib/text';

const PAGES = 4;

/** The work this person can see, newest first, up to 200. Stopped work takes nothing more, so it is left out. */
async function newestWork(database: AppDatabase, context: TenantContext) {
  const items: Array<{ id: string; title: string }> = [];
  let cursor: string | null = null;
  for (let page = 0; page < PAGES; page += 1) {
    const found: Awaited<ReturnType<typeof listWorkUnits>> = await listWorkUnits(
      database,
      context,
      cursor ? { cursor } : {},
    );
    items.push(...found.items.filter((work) => work.status !== 'cancelled'));
    cursor = found.nextCursor;
    if (!cursor) break;
  }
  return { items, isCut: cursor !== null };
}

/** Chooses a piece of work by its title. Older work than the list holds can still be given by its address. */
export async function WorkPicker({
  t,
  id,
  label,
  database,
  context,
}: {
  t: Text;
  id: string;
  label: string;
  database: AppDatabase;
  context: TenantContext;
}) {
  const { items, isCut } = await newestWork(database, context);
  return (
    <>
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} name="workUnitId" required={!isCut} defaultValue="">
        <option value="">{t('Choose the work')}</option>
        {items.map((work) => (
          <option key={work.id} value={work.id}>
            {work.title}
          </option>
        ))}
      </NativeSelect>
      {isCut && (
        <Label>
          {t('Not in the list? Paste the address of its page')}
          <Input name="workAddress" autoComplete="off" />
        </Label>
      )}
    </>
  );
}
