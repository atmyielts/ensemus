import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BrandIdentity } from '@/components/brand-identity';
import { AreaTabs } from './area-tabs';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemeToggle } from '@/components/theme-toggle';
// Shared display pieces (UX-11). Copy follows the spec's employee-facing terms: "work", "approval"
// and plain status words, never internal names.
import Link from 'next/link';
import type { Language } from '@/lib/i18n';
import { messageFor } from '@/lib/messages';
import { bytesText, dayText } from '@/lib/moment-words';
import { ENGLISH, phrases, type Text } from '@/lib/text';
import type { ReactNode } from 'react';
import { LocalTime } from './local-time';
import { NavigationIcon } from './navigation-icon';
import type { NavigationIcon as NavigationIconName } from './navigation-model';

const STATUS: Record<string, { label: string; tone: string }> = phrases({
  deleted: { label: 'Removed', tone: '' },
  received: { label: 'Saved, waiting to process', tone: 'attention' },
  parsing: { label: 'Processing document', tone: 'active' },
  searchable: { label: 'Available in search', tone: 'done' },
  rejected: { label: 'Rejected', tone: 'bad' },
  purged: { label: 'Removed', tone: '' },
  embedding: { label: 'Indexing for semantic search', tone: 'active' },
  embedded: { label: 'Indexed', tone: 'done' },
  proposed: { label: 'Needs review', tone: 'attention' },
  pending_review: { label: 'Waiting for an administrator to review', tone: 'attention' },
  verified: { label: 'Verified', tone: 'done' },
  disputed: { label: 'Needs another review', tone: 'attention' },
  superseded: { label: 'Replaced', tone: '' },
  answered: { label: 'Answered', tone: 'done' },
  no_evidence: { label: 'No supporting passages', tone: 'attention' },
  refused: { label: 'Could not answer', tone: 'attention' },
  unavailable: { label: 'Not available', tone: '' },
  started: { label: 'Getting started', tone: 'active' },
  waiting_for_brief: { label: 'Preparing the brief', tone: 'active' },
  waiting_for_acceptance: { label: 'Waiting for a person to review', tone: 'attention' },
  waiting_for_send: { label: 'Waiting for email confirmation', tone: 'attention' },
  queued: { label: 'Waiting to start', tone: '' },
  ready: { label: 'Ready', tone: 'active' },
  running: { label: 'In progress', tone: 'active' },
  blocked: { label: 'Blocked', tone: 'attention' },
  awaiting_approval: { label: 'Waiting for approval', tone: 'attention' },
  verifying: { label: 'Checking', tone: 'active' },
  completed: { label: 'Done', tone: 'done' },
  failed: { label: 'Failed', tone: 'bad' },
  cancelled: { label: 'Stopped', tone: '' },
  closed: { label: 'Closed', tone: '' },
  outdated: { label: 'Out of date', tone: 'attention' },
  pending: { label: 'Waiting', tone: 'attention' },
  approved: { label: 'Approved', tone: 'done' },
  denied: { label: 'Denied', tone: 'bad' },
  expired: { label: 'Expired', tone: '' },
  paused: { label: 'Paused', tone: 'attention' },
  waiting_for_approval: { label: 'Waiting for approval', tone: 'attention' },
  waiting_for_child: { label: 'Waiting for a delegated task', tone: 'active' },
  preparing: { label: 'Preparing', tone: 'active' },
  budget_exhausted: { label: 'Spending limit reached', tone: 'bad' },
  policy_denied: { label: 'Stopped by a rule', tone: 'bad' },
  timed_out: { label: 'Time limit reached', tone: 'bad' },
  outcome_unverified: { label: 'Needs a result check', tone: 'attention' },
  unknown: { label: 'Delivery unknown', tone: 'unknown' },
  unknown_external_state: { label: 'Delivery unknown', tone: 'unknown' },
  draft: { label: 'Draft', tone: '' },
  editing: { label: 'Draft', tone: '' },
  in_review: { label: 'In review', tone: 'attention' },
  submitted: { label: 'Submitted', tone: 'attention' },
  withdrawn: { label: 'Withdrawn', tone: '' },
  suspended: { label: 'Suspended', tone: 'bad' },
  requested: { label: 'Requested', tone: 'attention' },
  installing: { label: 'Installing', tone: 'active' },
  installed: { label: 'Installed', tone: 'done' },
  removed: { label: 'Removed', tone: '' },
  published: { label: 'Published', tone: 'done' },
  archived: { label: 'Archived', tone: '' },
  passed: { label: 'Passed', tone: 'done' },
  errored: { label: 'Could not finish', tone: 'bad' },
  active: { label: 'Active', tone: 'done' },
  probing: { label: 'Checking the connection', tone: 'active' },
  disabled: { label: 'Disabled', tone: '' },
  retired: { label: 'Retired', tone: '' },
  ended: { label: 'Ended', tone: '' },
  revoked: { label: 'Revoked', tone: '' },
});

/** How to name someone in a list of choices. Their address appears only if this viewer may see it. */
export function personLabel(person: { name: string; email: string | null }) {
  return person.email ? `${person.name} (${person.email})` : person.name;
}

export function StatusBadge({ status, t = ENGLISH }: { status: string; t?: Text }) {
  const known = STATUS[status] ?? { label: status, tone: '' };
  const tone: Record<string, string> = {
    active: 'bg-[var(--active-soft)] text-[var(--active)]',
    attention: 'bg-[var(--warn-soft)] text-[var(--warn)]',
    done: 'bg-[var(--good-soft)] text-[var(--good)]',
    bad: 'bg-[var(--danger-soft)] text-[var(--danger)]',
    unknown: 'bg-[var(--unknown-soft)] text-[var(--unknown)]',
  };
  return (
    <Badge
      variant="outline"
      className={`badge ${known.tone} border-transparent max-w-full whitespace-normal ${tone[known.tone] ?? 'bg-secondary text-muted-foreground'}`}
    >
      {t(known.label)}
    </Badge>
  );
}

const CLASSIFICATION: Record<string, string> = phrases({
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
});

/** Who can see something. A label, not a status, so it is drawn as an outline without a dot. */
export function ClassificationBadge({ value, t = ENGLISH }: { value: string; t?: Text }) {
  const tone = value === 'restricted' || value === 'confidential' ? ' attention' : '';
  return (
    <Badge
      variant="outline"
      className={`badge tag${tone} max-w-full whitespace-normal ${tone ? 'text-[var(--warn)]' : 'text-muted-foreground'}`}
    >
      {t(CLASSIFICATION[value] ?? value)}
    </Badge>
  );
}

/** The product's name, above the pages shown outside an organization. */
export function Wordmark({ t = ENGLISH }: { t?: Text }) {
  return (
    <div className="wordmark">
      <Link className="inline-flex items-center gap-2.5 text-foreground no-underline" href="/">
        <BrandIdentity />
      </Link>
      <span className="flex items-center gap-1">
        {/* The frame around the sign-in pages already holds the website's own language menu. */}
        <LanguageSwitch
          current={t.language}
          label={t('Language')}
          className="[.mk-auth_&]:hidden"
        />
        <ThemeToggle
          {...(t.language !== 'en' && {
            toLight: t('Switch to light theme'),
            toDark: t('Switch to dark theme'),
          })}
        />
      </span>
    </div>
  );
}

export function PageHead({
  title,
  description,
  actions,
  tab,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** The address of the tab this is, on a page that has several. */
  tab?: string;
}) {
  return (
    <>
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </header>
      <AreaTabs here={tab} />
    </>
  );
}

/**
 * Shows one known error. Unknown codes get a generic line, so URLs cannot inject text. A form in the browser has
 * only the English, so the server sends the sentence with the code when the person reads another language.
 */
export function ErrorNotice({
  code,
  message,
  t = ENGLISH,
}: {
  code?: string | undefined;
  message?: string | undefined;
  t?: Text;
}) {
  if (!code) return null;
  return (
    <Alert variant="destructive" className="border-destructive/35 bg-destructive/5">
      <AlertDescription className="text-destructive">
        {message ?? t(messageFor(code))}
      </AlertDescription>
    </Alert>
  );
}

export function Empty({
  children,
  action,
  title,
}: {
  children: ReactNode;
  action?: ReactNode;
  title?: string;
}) {
  return (
    <div className="empty">
      {title && <strong className="empty-title">{title}</strong>}
      <p>{children}</p>
      {action}
    </div>
  );
}

/** A destination is one clear linked row, consistently used by settings and builder overviews. */
export function DestinationList({
  items,
  label,
}: {
  items: readonly {
    href: string;
    label: string;
    description: string;
    icon: NavigationIconName;
  }[];
  label: string;
}) {
  return (
    <ul className="destination-list" aria-label={label}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="destination-row">
            <span className="destination-icon">
              <NavigationIcon name={item.icon} />
            </span>
            <span className="destination-copy">
              <strong>{item.label}</strong>
              <span>{item.description}</span>
            </span>
            <span className="destination-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <p className="back">
      {/* Tall enough to tap, and clear of the bar above it. The margin below gives the padding back. */}
      <Link href={href} className="-mb-1 inline-block py-1">
        <span aria-hidden="true">← </span>
        {children}
      </Link>
    </p>
  );
}

/** Ordinary links keep full no-JavaScript behavior. All equivalent action variants share CSS. */
export function ActionLink({
  href,
  children,
  variant = 'primary',
  target,
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'quiet';
  target?: '_blank' | undefined;
}) {
  return (
    <Button
      asChild
      variant={variant === 'primary' ? 'default' : variant === 'quiet' ? 'ghost' : 'outline'}
      className="h-10 whitespace-normal text-center px-4"
    >
      <Link href={href} target={target} rel={target === '_blank' ? 'noopener' : undefined}>
        {children}
      </Link>
    </Button>
  );
}

/** An explicit GET discards a stale form only after the person chooses to reload it. */
export function ReloadLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="button secondary" href={href}>
      {children}
    </a>
  );
}

/** A calendar day, such as a due date. Days are stored as whole UTC days, so they are shown as that day. */
export const formatDate = (value: Date, language: Language = 'en') => dayText(value, language);
/** A moment, shown in the reader's own time zone once the page is in the browser (UTC without JavaScript). */
export const formatDateTime = (value: Date, language: Language = 'en') => (
  <LocalTime iso={value.toISOString()} {...(language !== 'en' && { language })} />
);

export const formatBytes = (size: number, language: Language = 'en') => bytesText(size, language);

export const toDateInput = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : '');
