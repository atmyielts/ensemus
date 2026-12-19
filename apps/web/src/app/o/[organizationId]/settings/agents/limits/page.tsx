import { getAssistantLimits } from '@ensemus/application/ai-assistant-limits';
import { canProduct } from '@ensemus/domain/product-policy';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, Empty, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  handOnWords,
  LIMIT_FIELDS,
  limitLines,
  MOST_LEVELS,
  platformMost,
} from '@/lib/assistant-limits';
import { requireTenant } from '@/server/tenant';
import { setAssistantLimitsAction } from './actions';

export const metadata = { title: 'Company limits for assistants | Ensemus' };

const NOTICES: Readonly<Record<string, string>> = {
  saved: 'The new limits are in force.',
  same: 'These limits were already in force, so nothing changed.',
};

export default async function AssistantLimitsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const { error, notice } = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const head = (
    <>
      <BackLink href={`/o/${organizationId}/settings/agents`}>Assistant versions</BackLink>
      <PageHead
        title="Company limits for assistants"
        description="The most any assistant published in your company may be given. Each assistant still has limits of its own inside these, and your monthly budget applies as well."
      />
      <ErrorNotice code={error} />
    </>
  );

  if (!canProduct(context.role, 'security_policy.manage'))
    return (
      <>
        {head}
        <Empty title="Only owners can see this">
          An owner sets the limits for every assistant here. Ask one of them if you need a change.
        </Empty>
      </>
    );

  const view = await getAssistantLimits(database, context);
  const said = notice && Object.hasOwn(NOTICES, notice) ? NOTICES[notice] : undefined;
  const { limits } = view;

  return (
    <>
      {head}
      {said && (
        <p className="notice good" role="status">
          {said}
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="limits-now-heading">
            <h2 id="limits-now-heading">Limits in force</h2>
            {limits ? (
              <>
                <p className="muted">
                  {view.version === null
                    ? 'Nobody has set any yet, so only the limits of Ensemus itself apply.'
                    : `Version ${view.version}.`}
                </p>
                <dl className="details gap-above">
                  {limitLines(limits).map((line) => (
                    <div key={line.label}>
                      <dt>{line.label}</dt>
                      <dd>{line.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <p className="notice warn flush">
                The limits in force cannot be read, so no assistant can be published. Set them again
                below.
              </p>
            )}
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="limits-set-heading">
            <h2 id="limits-set-heading">Set new limits</h2>
            <ul>
              <li>They apply to every assistant published from now on.</li>
              <li>
                An assistant already published, and a run already going, keeps the limits it has.
                Raising a limit here never gives either of them more.
              </li>
              <li>
                Lowering how far work may be handed on applies at once. For any other limit, publish
                the assistant again to bring it under the new one.
              </li>
              <li>
                An assistant waiting to be published needs its checks on the real model run again.
              </li>
              <li>An older version of an assistant can no longer be put back in use.</li>
            </ul>
            <form action={setAssistantLimitsAction} className="fields gap-above">
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="version" value={view.latestVersion} />
              <Label>
                Handing work to another assistant
                <NativeSelect
                  name="maxDelegationDepth"
                  defaultValue={limits?.maxDelegationDepth ?? 0}
                >
                  {Array.from({ length: MOST_LEVELS + 1 }, (_, levels) => (
                    <option key={levels} value={levels}>
                      {handOnWords(levels)}
                    </option>
                  ))}
                </NativeSelect>
                <small className="muted">
                  With 1 level, an assistant may ask another one, which may not ask a third.
                  Choosing a level lets such an assistant be published. It does not turn handing on
                  itself on: that is off in every installation of Ensemus until whoever runs it has
                  had it reviewed, and until then the run stops instead. It has not been tested with
                  a real AI model.
                </small>
              </Label>
              {LIMIT_FIELDS.map(({ name, label, hint }) => {
                const most = platformMost(name);
                return (
                  <Label key={name}>
                    {label}
                    <Input
                      name={name}
                      inputMode="numeric"
                      pattern="[0-9]{1,16}"
                      autoComplete="off"
                      defaultValue={limits?.[name] ?? ''}
                    />
                    <small className="muted">
                      {hint} Leave it empty for no company limit.
                      {most !== null && ` Ensemus never allows more than ${most}.`}
                    </small>
                  </Label>
                );
              })}
              <Label>
                Spending in one run, in US dollars
                <Input
                  name="maxCostUsd"
                  inputMode="decimal"
                  pattern="[0-9]{1,9}(\.[0-9]{1,6})?"
                  autoComplete="off"
                  defaultValue={limits?.maxCostUsd ?? ''}
                />
                <small className="muted">
                  A ceiling and not a charge. Leave it empty for no company limit.
                </small>
              </Label>
              <div>
                <SubmitButton working="Saving">Set these limits</SubmitButton>
              </div>
            </form>
          </section>
        </Card>

        <Card asChild>
          <section className="card" aria-labelledby="limits-history-heading">
            <h2 id="limits-history-heading">Earlier versions</h2>
            {view.history.length === 0 ? (
              <Empty title="No versions yet">
                Each time an owner sets limits, the version, the person and the time appear here.
              </Empty>
            ) : (
              <ul className="list">
                {view.history.map((row) => (
                  <li key={row.version} className="block">
                    <div className="spread">
                      <strong>Version {row.version}</strong>
                      {row.active && <span className="badge active">In force</span>}
                    </div>
                    <small>
                      Set by {row.createdBy ?? 'someone who has left'},{' '}
                      {formatDateTime(row.createdAt)}
                    </small>
                    <details className="gap-above-small">
                      <summary>What it allowed</summary>
                      {row.limits ? (
                        <ul>
                          {limitLines(row.limits).map((line) => (
                            <li key={line.label}>
                              {line.label}: {line.value}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>This version cannot be read.</p>
                      )}
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Card>
      </div>
    </>
  );
}
