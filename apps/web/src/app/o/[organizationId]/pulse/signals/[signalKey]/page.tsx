import { Card } from '@/components/ui/card';
import { AppError } from '@ensemus/application';
import { getPulseSignal } from '@ensemus/application/pulse';
import { createPulseMetadataReaders } from '@ensemus/application/pulse-metadata';
import { notFound } from 'next/navigation';
import { BackLink, Empty, PageHead, formatDateTime } from '@/components/ui';
import { PulseSignalRow } from '@/components/pulse/view';
import { pulseReason } from '@/lib/reason-words';
import { requireTenant } from '@/server/tenant';
export const metadata = { title: 'Pulse source evidence | Ensemus' };
export default async function PulseEvidencePage({
  params,
}: {
  params: Promise<{ organizationId: string; signalKey: string }>;
}) {
  const { organizationId, signalKey } = await params;
  const { database, context } = await requireTenant(organizationId);
  const base = `/o/${organizationId}/pulse`;
  let signal;
  try {
    signal = await getPulseSignal(database, context, createPulseMetadataReaders(), signalKey);
  } catch (error) {
    if (error instanceof AppError && error.code === 'NOT_FOUND') notFound();
    if (error instanceof AppError && error.code === 'CAPABILITY_UNAVAILABLE')
      return (
        <>
          <BackLink href={base}>Back to Company Pulse</BackLink>
          <PageHead title="This record cannot be read right now" />
          <Empty>
            The record behind this signal could not be read just now. Go back to Pulse, or open the
            related work once it is available again.
          </Empty>
        </>
      );
    throw error;
  }
  return (
    <>
      <BackLink href={base}>Back to Company Pulse</BackLink>
      <PageHead
        title="Where this signal comes from"
        description="Pulse worked this out again just now, from the record below and only what you can see."
      />
      <div className="stack">
        <section aria-labelledby="fact-heading">
          <h2 id="fact-heading">What is recorded</h2>
          <Card asChild>
            <div className="card">
              <PulseSignalRow
                organizationId={organizationId}
                signal={signal}
                showControls={false}
              />
            </div>
          </Card>
        </section>
        <section aria-labelledby="reason-heading">
          <h2 id="reason-heading">Why it is pointed out</h2>
          <ul className="list">
            {signal.evidence.map((item) => (
              <li key={`${item.kind}:${item.id}`}>
                <span>{pulseReason(item.reasonCode)}</span>
                <span className="muted">{formatDateTime(item.observedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
