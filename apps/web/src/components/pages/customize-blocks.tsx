import { listObjectTypes } from '@ensemus/application/custom-objects';
import { refOf, type PageView } from '@ensemus/application/pages';
import { PAGE_LIMITS, SINGLE_KINDS, type PageBlock } from '@ensemus/domain/pages';
import { ArrowDownIcon, ArrowUpIcon, EyeIcon, EyeOffIcon, XIcon } from 'lucide-react';
import { ConfirmForm } from '@/components/confirm-form';
import { SubmitButton } from '@/components/submit-button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { placesFor } from '@/lib/page-places';
import { BLOCK_NAME } from '@/lib/page-view';
import type { Text } from '@/lib/text';
import { addBlockAction, changeBlockAction } from '@/server/page-actions';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireTenant } from '@/server/tenant';

const ICON_BUTTON = 'quiet size-11';

/** The blocks of a page as a list to arrange. Every control is a button in a form, so it works without scripts. */
export async function CustomizeBlocks({
  t,
  organizationId,
  page,
}: {
  t: Text;
  organizationId: string;
  page: PageView;
}) {
  const { context, database } = await requireTenant(organizationId);
  const types = await listObjectTypes(database, context);
  const places = placesFor(t, {
    base: `/o/${organizationId}`,
    role: context.role,
    hidden: hiddenAreas(),
  });
  const which = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="page" value={refOf(page)} />
      <input type="hidden" name="version" value={page.version} />
    </>
  );
  const nameOf = (block: PageBlock) =>
    block.kind === 'note'
      ? t('Note', undefined, 'page')
      : block.kind === 'records'
        ? (types.find((type) => type.id === block.typeId)?.displayName ?? t('Not available'))
        : t(BLOCK_NAME[block.kind]);
  const { blocks } = page;
  const singles = SINGLE_KINDS.filter((kind) => !blocks.some((block) => block.kind === kind));
  return (
    <div className="grid max-w-2xl gap-4">
      <ol className="m-0 grid list-none gap-2 p-0" aria-label={t('Blocks')}>
        {blocks.map((block, index) => {
          const name = nameOf(block);
          const loses = block.kind === 'note' && block.text !== '';
          return (
            <li
              key={block.id}
              id={`block-${block.id}`}
              className="grid scroll-mt-20 gap-2 rounded-lg border border-border px-3 py-1"
            >
              <form action={changeBlockAction} className="flex items-center">
                {which}
                <input type="hidden" name="block" value={block.id} />
                <span
                  className={`min-w-0 grow [overflow-wrap:anywhere] ${block.hidden ? 'text-muted-foreground' : ''}`}
                >
                  {name}
                  {block.hidden && <small> · {t('Hidden')}</small>}
                </span>
                {index > 0 && (
                  <SubmitButton
                    className={ICON_BUTTON}
                    name="do"
                    value="up"
                    label={t('Move up: {name}', { name })}
                  >
                    <ArrowUpIcon aria-hidden="true" />
                  </SubmitButton>
                )}
                {index < blocks.length - 1 && (
                  <SubmitButton
                    className={ICON_BUTTON}
                    name="do"
                    value="down"
                    label={t('Move down: {name}', { name })}
                  >
                    <ArrowDownIcon aria-hidden="true" />
                  </SubmitButton>
                )}
                <SubmitButton
                  className={ICON_BUTTON}
                  name="do"
                  value={block.hidden ? 'show' : 'hide'}
                  label={block.hidden ? t('Show: {name}', { name }) : t('Hide: {name}', { name })}
                >
                  {block.hidden ? (
                    <EyeIcon aria-hidden="true" />
                  ) : (
                    <EyeOffIcon aria-hidden="true" />
                  )}
                </SubmitButton>
                {!loses && (
                  <SubmitButton
                    className={ICON_BUTTON}
                    name="do"
                    value="remove"
                    label={t('Remove: {name}', { name })}
                  >
                    <XIcon aria-hidden="true" />
                  </SubmitButton>
                )}
              </form>
              {loses && (
                <div className="grid gap-2 pb-2">
                  <p className="muted m-0 line-clamp-2 whitespace-pre-line [overflow-wrap:anywhere]">
                    {block.text}
                  </p>
                  <ConfirmForm
                    action={changeBlockAction}
                    fields={
                      <>
                        {which}
                        <input type="hidden" name="block" value={block.id} />
                        <input type="hidden" name="do" value="remove" />
                      </>
                    }
                    summary={t('Remove')}
                    consequence={t('The note’s text is deleted.')}
                    confirmLabel={t('Remove it')}
                  />
                </div>
              )}
              {block.kind === 'shortcuts' && (
                <form action={changeBlockAction} className="grid gap-2 pb-2">
                  {which}
                  <input type="hidden" name="block" value={block.id} />
                  <input type="hidden" name="do" value="places" />
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    {places.map(({ place, label }) => (
                      <Label key={place} className="flex min-h-11 items-center gap-2">
                        <input
                          type="checkbox"
                          name="place"
                          value={place}
                          defaultChecked={block.places.includes(place)}
                        />
                        {label}
                      </Label>
                    ))}
                  </div>
                  <div>
                    <SubmitButton className="secondary min-h-11">{t('Save')}</SubmitButton>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ol>
      {blocks.length < PAGE_LIMITS.blocks && (
        <form action={addBlockAction} className="flex flex-wrap items-end gap-2">
          {which}
          <Label className="grid min-w-0 grow basis-48 gap-1">
            {t('New block')}
            <NativeSelect name="kind" className="[&>select]:h-11">
              <option value="note">{t('Note', undefined, 'page')}</option>
              <option value="shortcuts">{t(BLOCK_NAME.shortcuts)}</option>
              {singles.map((kind) => (
                <option key={kind} value={kind}>
                  {t(BLOCK_NAME[kind])}
                </option>
              ))}
              {types.length > 0 && (
                <optgroup label={t(BLOCK_NAME.records)}>
                  {types.map((type) => (
                    <option key={type.id} value={`records:${type.id}`}>
                      {type.displayName}
                    </option>
                  ))}
                </optgroup>
              )}
            </NativeSelect>
          </Label>
          <SubmitButton className="secondary min-h-11">{t('Add')}</SubmitButton>
        </form>
      )}
    </div>
  );
}
