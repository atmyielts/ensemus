import { readNote, type NoteBlock } from '@ensemus/domain/pages';
import { SquareCheckIcon, SquareIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClientWords } from '@/components/client-words';
import type { Text } from '@/lib/text';
import { saveNoteAction, tickNoteAction } from '@/server/page-actions';
import { NoteEditor } from './note-editor';

const LINES = 'max-w-[68ch] [overflow-wrap:anywhere]';

/**
 * A note as its person typed it. React writes every word as text, so nothing in a note can be markup. Its person
 * ticks a to-do where it stands and opens the text under it; anyone else reads it.
 */
export function Note({
  t,
  organizationId,
  page,
  block,
  canEdit,
}: {
  t: Text;
  organizationId: string;
  page: string;
  block: NoteBlock;
  canEdit: boolean;
}) {
  const where = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="block" value={block.id} />
    </>
  );
  const todo = (item: { line: number; done: boolean; text: string }) => {
    const Box = item.done ? SquareCheckIcon : SquareIcon;
    const said = item.done ? 'text-muted-foreground line-through' : '';
    if (!canEdit)
      return (
        <span className="flex items-start gap-2 py-1">
          <Box className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span className="visually-hidden">{item.done ? t('Done') : t('To do')}: </span>
          <span className={said}>{item.text}</span>
        </span>
      );
    return (
      <form action={tickNoteAction}>
        {where}
        <input type="hidden" name="line" value={item.line} />
        <input type="hidden" name="said" value={item.text} />
        <input type="hidden" name="done" value={item.done ? 'no' : 'yes'} />
        <Button
          type="submit"
          variant="ghost"
          role="checkbox"
          aria-checked={item.done}
          className="h-auto min-h-11 w-full justify-start gap-2 px-1 text-left text-base font-normal whitespace-normal md:text-sm"
        >
          <Box aria-hidden="true" />
          <span className={`min-w-0 [overflow-wrap:anywhere] ${said}`}>{item.text}</span>
        </Button>
      </form>
    );
  };
  return (
    <section className="grid gap-2" aria-label={t('Note', undefined, 'page')}>
      {readNote(block.text).map((part, index) => {
        switch (part.is) {
          case 'heading':
            return part.level === 1 ? (
              <h2 key={index} className={LINES}>
                {part.text}
              </h2>
            ) : (
              <h3 key={index} className={LINES}>
                {part.text}
              </h3>
            );
          case 'paragraph':
            return (
              <p key={index} className={`m-0 whitespace-pre-line ${LINES}`}>
                {part.lines.join('\n')}
              </p>
            );
          case 'list': {
            const List = part.ordered ? 'ol' : 'ul';
            return (
              <List
                key={index}
                className={`m-0 ps-6 ${part.ordered ? 'list-decimal' : 'list-disc'} ${LINES}`}
              >
                {part.items.map((item, at) => (
                  <li key={at}>{item}</li>
                ))}
              </List>
            );
          }
          case 'todos':
            return (
              <ul key={index} className={`m-0 list-none p-0 ${LINES}`}>
                {part.items.map((item) => (
                  <li key={item.line}>{todo(item)}</li>
                ))}
              </ul>
            );
        }
      })}
      {canEdit && (
        <ClientWords t={t} areas={['page-note']}>
          <NoteEditor action={saveNoteAction} text={block.text}>
            {where}
          </NoteEditor>
        </ClientWords>
      )}
    </section>
  );
}
