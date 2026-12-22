import { readNote } from '@ensemus/domain/pages';
import { Fragment, type ReactNode } from 'react';

const MARKED = /\*\*([^*\n]+)\*\*|`([^`\n]+)`/g;

/** Bold and code inside a line. Everything else is shown as it was written. */
function marked(line: string): ReactNode {
  const parts: ReactNode[] = [];
  let from = 0;
  for (const found of line.matchAll(MARKED)) {
    parts.push(line.slice(from, found.index));
    parts.push(
      found[1] ? (
        <strong key={found.index}>{found[1]}</strong>
      ) : (
        <code key={found.index}>{found[2]}</code>
      ),
    );
    from = found.index + found[0].length;
  }
  return parts.length ? [...parts, line.slice(from)] : line;
}

/**
 * What an assistant wrote, with its headings, lists and bold words as such. React writes every word as text, so
 * nothing in an answer can be markup, a link or a picture (ADR-082).
 */
export function Written({ text }: { text: string }) {
  return (
    <div className="grid max-w-[68ch] gap-3 wrap-anywhere">
      {readNote(text).map((part, index) => {
        if (part.is === 'heading')
          return (
            <p key={index} className="m-0 font-semibold">
              {marked(part.text)}
            </p>
          );
        if (part.is === 'paragraph')
          return (
            <p key={index} className="m-0">
              {part.lines.map((line, at) => (
                <Fragment key={at}>
                  {at > 0 && <br />}
                  {marked(line)}
                </Fragment>
              ))}
            </p>
          );
        const ordered = part.is === 'list' && part.ordered;
        const List = ordered ? 'ol' : 'ul';
        const items =
          part.is === 'list'
            ? part.items
            : part.items.map((item) => `${item.done ? '☑' : '☐'} ${item.text}`);
        const marks = ordered ? 'list-decimal' : part.is === 'todos' ? 'list-none' : 'list-disc';
        return (
          <List key={index} className={`m-0 grid gap-1 ps-6 ${marks}`}>
            {items.map((item, at) => (
              <li key={at}>{marked(item)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
