import { BotIcon, CheckIcon, ChevronRightIcon, Table2Icon, UserPlusIcon } from 'lucide-react';
import Link from 'next/link';
import type { Text } from '@/lib/text';

/**
 * What gets a new company going, for whoever can do it (ADR-084). Each step is read from what is really there, and
 * the card is gone once all of them are.
 */
export function FirstSteps({
  t,
  base,
  answers,
  hasTable,
  hasPeople,
}: {
  t: Text;
  base: string;
  /** Whether the assistant can answer now. */
  answers: boolean;
  hasTable: boolean;
  hasPeople: boolean;
}) {
  const steps = [
    {
      done: answers,
      href: `${base}/settings/assistant`,
      icon: BotIcon,
      title: t('Switch on the assistant'),
      hint: t('Until then, what people write is saved as tasks.'),
    },
    {
      done: hasTable,
      href: `${base}/objects`,
      icon: Table2Icon,
      title: t('Make your first table'),
      hint: t('Customers, stock, orders: start from a ready one.'),
    },
    {
      done: hasPeople,
      href: `${base}/people?show=invitations`,
      icon: UserPlusIcon,
      title: t('Invite a colleague'),
      hint: t('They get an assistant of their own.'),
    },
  ];
  const done = steps.filter((step) => step.done).length;
  if (done === steps.length) return null;
  const tile = 'grid size-8 shrink-0 place-items-center rounded-lg';
  return (
    <section
      className="min-w-0 rounded-xl border border-border bg-card px-4 pt-3.5 pb-2"
      aria-labelledby="first-steps"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="first-steps" className="m-0 text-base font-medium">
          {t('Get your company ready')}
        </h2>
        <small>{t('{done} of {all} done', { done, all: steps.length })}</small>
      </div>
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${(done / steps.length) * 100}%` }}
        />
      </div>
      <ul className="-mx-2 mt-2 mb-0 list-none p-0">
        {steps.map(({ done: finished, href, icon: Icon, title, hint }) =>
          finished ? (
            <li
              key={href}
              className="flex min-w-0 items-center gap-3 px-2 py-1.5 text-muted-foreground"
            >
              <span aria-hidden="true" className={`${tile} bg-muted`}>
                <CheckIcon className="size-4" />
              </span>
              <span className="min-w-0 wrap-anywhere">
                {title}
                <span className="visually-hidden">, {t('done')}</span>
              </span>
            </li>
          ) : (
            <li key={href}>
              <Link
                href={href}
                className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 text-foreground no-underline hover:bg-muted"
              >
                <span aria-hidden="true" className={`${tile} bg-primary/10 text-primary`}>
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className="block font-medium">{title}</span>
                  <small className="block">{hint}</small>
                </span>
                <ChevronRightIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
