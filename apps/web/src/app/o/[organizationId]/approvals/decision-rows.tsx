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
import type { Text } from '@/lib/text';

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

export function WaitingRows({
  t,
  base,
  items,
}: {
  t: Text;
  base: string;
  items: readonly WaitingDecision[];
}) {
  return (
    <Rows
      id="waiting-heading"
      heading={
        <>
          {t('Waiting for you')} <span className="count">{items.length}</span>
        </>
      }
    >
      {items.map((item) => (
        <li key={`${item.kind}-${item.id}`}>
          <Link className="activity-row" href={decisionHref(base, item)}>
            <span className="activity-subject">
              <span className="activity-title">{decisionTitle(item, t)}</span>
              <small>
                {decisionAsk(item, t)} · {askedBy(item, t)}
              </small>
            </span>
            <span className="activity-meta">
              <small>
                {item.decideBy ? (
                  <>
                    {t.parts('Decide by {when}', {
                      when: formatDateTime(item.decideBy, t.language),
                    })}
                  </>
                ) : (
                  <>
                    {t.parts('Since {when}', {
                      when: formatDateTime(item.waitingSince, t.language),
                    })}
                  </>
                )}
              </small>
              <StatusBadge status="pending" t={t} />
            </span>
            <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </Rows>
  );
}

export function DecidedRows({
  t,
  base,
  items,
  me,
}: {
  t: Text;
  base: string;
  items: readonly DecidedItem[];
  me: string;
}) {
  return (
    <Rows id="decided-heading" heading={t('Newest first')}>
      {items.map((item) => (
        <li key={`${item.kind}-${item.id}`}>
          <Link className="activity-row" href={decisionHref(base, item)}>
            <span className="activity-subject">
              <span className="activity-title">{decisionTitle(item, t)}</span>
              <small>
                {decisionAsk(item, t)} · {decidedLine(item, me, t)}
              </small>
              {item.reason && (
                <small className="wrap-anywhere">
                  {t.parts('Reason: {reason}', { reason: item.reason })}
                </small>
              )}
            </span>
            <span className="activity-meta">
              <small>{formatDateTime(item.decidedAt, t.language)}</small>
              <StatusBadge status={outcomeStatus(item.outcome)} t={t} />
            </span>
            <ChevronRightIcon className="activity-chevron" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </Rows>
  );
}
