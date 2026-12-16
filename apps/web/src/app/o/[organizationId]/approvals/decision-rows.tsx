import type { DecidedItem, WaitingDecision } from '@ensemus/application/decisions';
import { ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { formatDateTime, StatusBadge } from '@/components/ui';
import {
  askedBy,
  decidedLine,
  decisionAsk,
  decisionHref,
  decisionTitle,
  outcomeStatus,
} from '@/lib/decision-view';

function Rows({ id, heading, children }: { id: string; heading: ReactNode; children: ReactNode }) {
  return (
    <Card asChild className="block bg-transparent">
      <section className="activity-list" aria-labelledby={id}>
        <h2 className="activity-heading" id={id}>
          {heading}
        </h2>
        <ul className="activity-rows" role="list">
          {children}
        </ul>
      </section>
    </Card>
  );
}

export function WaitingRows({ base, items }: { base: string; items: readonly WaitingDecision[] }) {
  return (
    <Rows
      id="waiting-heading"
      heading={
        <>
          Waiting for you <span className="count">{items.length}</span>
        </>
      }
    >
      {items.map((item) => (
        <li key={`${item.kind}-${item.id}`}>
          <Link className="activity-row" href={decisionHref(base, item)}>
            <span className="activity-subject">
              <span className="activity-title">{decisionTitle(item)}</span>
              <small>
                {decisionAsk(item)} · {askedBy(item)}
              </small>
            </span>
            <span className="activity-meta">
              <small>
                {item.decideBy ? (
                  <>Decide by {formatDateTime(item.decideBy)}</>
                ) : (
                  <>Since {formatDateTime(item.waitingSince)}</>
                )}
              </small>
              <StatusBadge status="pending" />
            </span>
            <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </Rows>
  );
}

export function DecidedRows({
  base,
  items,
  me,
}: {
  base: string;
  items: readonly DecidedItem[];
  me: string;
}) {
  return (
    <Rows id="decided-heading" heading="Newest first">
      {items.map((item) => (
        <li key={`${item.kind}-${item.id}`}>
          <Link className="activity-row" href={decisionHref(base, item)}>
            <span className="activity-subject">
              <span className="activity-title">{decisionTitle(item)}</span>
              <small>
                {decisionAsk(item)} · {decidedLine(item, me)}
              </small>
              {item.reason && <small className="wrap-anywhere">Reason: {item.reason}</small>}
            </span>
            <span className="activity-meta">
              <small>{formatDateTime(item.decidedAt)}</small>
              <StatusBadge status={outcomeStatus(item.outcome)} />
            </span>
            <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </Rows>
  );
}
