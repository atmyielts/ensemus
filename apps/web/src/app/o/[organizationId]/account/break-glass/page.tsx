import { listBreakGlassRequests } from '@ensemus/application/saas/break-glass';
import { loadSaasConfig } from '@ensemus/config';
import Link from 'next/link';
import { ConfirmForm } from '@/components/confirm-form';
import {
  ActionLink,
  BackLink,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
} from '@/components/ui';
import { decideBreakGlassAction } from '@/server/support-actions';
import { orNotFound, requireAccountTenant } from '@/server/tenant';
export const metadata = { title: 'Support access requests | Ensemus' };

const subjects: Record<string, string> = {
  work_unit: 'A piece of work',
  artifact: 'A file',
  client: 'A client',
  project: 'A project',
};
const states: Record<string, string> = {
  requested: 'Waiting for an answer',
  authorized: 'Agreement recorded',
  denied: 'Refused',
  revoked: 'Withdrawn',
  expired: 'Ended',
};

export default async function BreakGlassPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { organizationId } = await params,
    { database, context } = await requireAccountTenant(organizationId),
    requests = await orNotFound(listBreakGlassRequests(database, context)),
    config = loadSaasConfig().breakGlass;
  return (
    <div className="stack">
      <BackLink href={`/o/${organizationId}/account/support`}>Support</BackLink>
      <PageHead
        title="Support access requests"
        description="Support can ask an owner to agree to it looking at one named item for a set time."
      />
      <ErrorNotice code={(await searchParams).error} />
      <p className="notice">
        <strong>Agreeing here does not let support see anything.</strong> Ensemus has no way for
        support to open your work, so this only keeps a record that you agreed. You never need to
        agree to get help: write what support needs to know in your ticket.
      </p>
      {!config.enabled && (
        <p className="notice">
          Support access requests are turned off here, so nobody can agree to a new one. You can
          still refuse a request that is waiting, or withdraw one you agreed to before.
        </p>
      )}
      {requests.length === 0 ? (
        <Empty
          title="No requests"
          action={
            <ActionLink href={`/o/${organizationId}/account/support`} variant="secondary">
              Back to support
            </ActionLink>
          }
        >
          Support has not asked to look at anything.
        </Empty>
      ) : (
        <ul className="list">
          {requests.map((request) => (
            <li key={request.id}>
              <section className="stack">
                <div>
                  <h2>{request.scopeLabel ?? 'Record no longer available'}</h2>
                  <p>
                    {subjects[request.scopeType] ?? 'An item'} ·{' '}
                    {states[request.state] ?? 'Being worked out'}
                  </p>
                  <Link href={`/o/${organizationId}/account/support/${request.ticketId}`}>
                    Related ticket
                  </Link>
                </div>
                <dl className="facts">
                  <dt>Why they asked</dt>
                  <dd>See the related ticket</dd>
                  <dt>For how long</dt>
                  <dd>{request.requestedMinutes} minutes</dd>
                  <dt>Support’s own approval</dt>
                  <dd>{request.operatorAuthorized ? 'Recorded' : 'Not yet'}</dd>
                  <dt>Your agreement</dt>
                  <dd>{request.customerAuthorized ? 'Recorded' : 'Not yet'}</dd>
                  <dt>Ends</dt>
                  <dd>
                    {request.expiresAt
                      ? formatDateTime(request.expiresAt)
                      : 'Starts only after both sides agree'}
                  </dd>
                </dl>
                {request.state === 'requested' &&
                  config.enabled &&
                  request.scopeLabel &&
                  !request.customerAuthorized &&
                  request.requestedMinutes <= config.maxMinutes && (
                    <ConfirmForm
                      action={decideBreakGlassAction}
                      summary="Record that you agree"
                      consequence="I agree to this item and length of time. I understand this is only a record, and support still cannot see the item."
                      confirmLabel="Record my agreement"
                      fields={
                        <>
                          <input type="hidden" name="organizationId" value={organizationId} />
                          <input type="hidden" name="requestId" value={request.id} />
                          <input type="hidden" name="version" value={request.version} />
                          <input type="hidden" name="decision" value="authorize" />
                        </>
                      }
                    />
                  )}
                {(request.state === 'requested' || request.state === 'authorized') && (
                  <ConfirmForm
                    action={decideBreakGlassAction}
                    summary={
                      request.state === 'authorized' ? 'Withdraw agreement' : 'Refuse request'
                    }
                    consequence={
                      request.state === 'authorized'
                        ? 'Withdraw my agreement now.'
                        : 'Refuse this request. Support would have to ask again.'
                    }
                    confirmLabel={
                      request.state === 'authorized' ? 'Withdraw agreement' : 'Refuse request'
                    }
                    fields={
                      <>
                        <input type="hidden" name="organizationId" value={organizationId} />
                        <input type="hidden" name="requestId" value={request.id} />
                        <input type="hidden" name="version" value={request.version} />
                        <input
                          type="hidden"
                          name="decision"
                          value={request.state === 'authorized' ? 'revoke' : 'deny'}
                        />
                      </>
                    }
                  />
                )}
              </section>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
