'use client';

import { SearchIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';

/** Narrows a list on the page as somebody types. Without scripts the whole list is there. */
export function ListSearch({
  label,
  nothing,
  rows,
  className,
}: {
  label: string;
  /** Said when nothing matches. */
  nothing: string;
  /** Each row, and the words it is found by. */
  rows: readonly { key: string; words: string; row: ReactNode }[];
  className?: string;
}) {
  const [typed, setTyped] = useState('');
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter((each) =>
    words.every((word) => each.words.toLowerCase().includes(word)),
  );
  return (
    <div className="grid min-w-0 gap-3">
      {rows.length > 5 && (
        <div className="relative max-w-80">
          <SearchIcon
            className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            className="ps-8"
            aria-label={label}
            placeholder={label}
            autoComplete="off"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </div>
      )}
      <ul className={className}>{shown.map(({ row }) => row)}</ul>
      <p className="muted m-0" role="status">
        {shown.length === 0 && typed ? nothing : ''}
      </p>
    </div>
  );
}
