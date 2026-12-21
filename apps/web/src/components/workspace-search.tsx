'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SearchIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useText } from '@/components/words';
import type { NavGroup } from '@/components/navigation-model';
import { jumpTo } from '@/lib/jump';
import type { ChatLink } from '@/components/chat-list';
/** The real search page remains the native link target; the dialog is an optional keyboard shortcut. */
export function WorkspaceSearch({
  base,
  groups,
  chats,
}: {
  base: string;
  groups: readonly NavGroup[];
  chats: readonly ChatLink[];
}) {
  const t = useText('shell');
  const [open, setOpen] = useState(false),
    [words, setWords] = useState(''),
    first = useRef<HTMLAnchorElement>(null),
    trigger = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setWords('');
        setOpen((value) => !value);
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  const found = jumpTo(words, groups, chats, base);
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        setWords('');
      }}
    >
      <Button
        asChild
        variant="outline"
        className="workspace-search-trigger h-8 gap-2 border-transparent bg-transparent px-2 text-xs text-muted-foreground"
      >
        <Link
          ref={trigger}
          href={`${base}/search`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={(event) => {
            if (
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            setOpen(true);
          }}
        >
          <SearchIcon aria-hidden="true" />
          <span className="workspace-search-label">{t('Search')}</span>
          <kbd
            aria-hidden="true"
            className="workspace-search-shortcut rounded border border-border px-1 font-mono text-[10px]"
          >
            ⌘ K
          </kbd>
        </Link>
      </Button>
      <DialogContent
        className="sm:max-w-xl"
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{t('Search the company')}</DialogTitle>
          <DialogDescription>
            {t('Find work, people, clients and document passages you have access to.')}
          </DialogDescription>
        </DialogHeader>
        <form action={`${base}/search`} method="get" role="search" className="grid gap-4">
          <Label htmlFor="workspace-query">{t('Search')}</Label>
          <Input
            id="workspace-query"
            type="search"
            name="q"
            required
            maxLength={200}
            autoComplete="off"
            placeholder={t('A name, a word or a phrase')}
            value={words}
            onChange={(event) => setWords(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowDown' || !first.current) return;
              event.preventDefault();
              first.current.focus();
            }}
          />
          {found.length > 0 && (
            <nav aria-label={t('Go straight to')} className="grid min-w-0 gap-1">
              <span className="text-xs text-muted-foreground">{t('Go straight to')}</span>
              <ul className="m-0 grid min-w-0 list-none gap-0.5 p-0">
                {found.map((place, index) => (
                  <li key={place.href} className="min-w-0">
                    <Link
                      ref={index === 0 ? first : undefined}
                      href={place.href}
                      onClick={() => {
                        setOpen(false);
                        setWords('');
                      }}
                      className="flex min-h-9 min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-foreground no-underline hover:bg-muted"
                    >
                      <span className="min-w-0 truncate">{place.label}</span>
                      {place.within && (
                        <small className="ms-auto shrink-0 text-muted-foreground">
                          {place.within}
                        </small>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-muted-foreground">{t('Esc to close')}</span>
            <Button type="submit">{t('Search')}</Button>
          </div>
        </form>
        {/* The dialog's own close button, in the same place and look, said in the chosen language. */}
        <DialogClose asChild>
          <Button variant="ghost" className="absolute top-2 right-2" size="icon-sm">
            <XIcon />
            <span className="sr-only">{t('Close')}</span>
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
