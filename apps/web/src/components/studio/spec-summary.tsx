import type { getPublishReviewSnapshot } from '@ensemus/application/publish-reviews';
import type { NamedSkill } from '@ensemus/application/ai-agent-skills';
import { ClassificationBadge } from '@/components/ui';
import { ENGLISH, phrases, type Text } from '@/lib/text';
import { SkillList } from './skill-list';
import { toolName } from './tool-words';

type FrozenSpec = Awaited<ReturnType<typeof getPublishReviewSnapshot>>;

/** A readable view of the exact frozen spec, never a new assessment of a changed draft. */
export function SpecSummary({
  snapshot,
  sourceNames = {},
  toolNames = {},
  skills = [],
  t = ENGLISH,
}: {
  snapshot: FrozenSpec;
  sourceNames?: Readonly<Record<string, string>>;
  toolNames?: Readonly<Record<string, string>>;
  skills?: readonly NamedSkill[];
  t?: Text;
}) {
  if (snapshot.kind === 'process_draft') {
    const spec = snapshot.spec;
    const kindName = phrases({
      work_item: 'Work for a person',
      agent_task: 'Published assistant step',
      human_approval: 'Approval by a person',
      external_action: 'Proposed outside action',
      evidence_check: 'A check that it is done',
    });
    const approverName = phrases({
      process_owner: 'The workflow publisher or an eligible organization administrator',
      starter_manager: 'The manager of the person who starts the run',
      named_reviewer: 'The named reviewer for the run',
    });
    const evidenceName = phrases({
      artifact_attached: 'A file is attached',
      external_receipt: 'A verified outside-action receipt exists',
      reviewer_approved: 'The current result has a person’s approval',
    });
    return (
      <>
        <p>
          {t('Who can see this:')} <ClassificationBadge value={spec.classification} t={t} />
        </p>
        <ul className="list" aria-label={t('Frozen workflow steps')}>
          {spec.steps.map((step) => (
            <li key={step.key}>
              <div>
                <strong>{step.label}</strong>
                <br />
                <small>
                  {t(kindName[step.kind])} ·{' '}
                  {step.after.length
                    ? t('Waits for {steps}', {
                        steps: step.after
                          .map(
                            (key) =>
                              spec.steps.find((s) => s.key === key)?.label ??
                              t('An earlier configured step'),
                          )
                          .join(', '),
                      })
                    : t('First step')}
                </small>
                {step.toolId && (
                  <p>{t('Action: {action}', { action: toolName(step.toolId, {}, t) })}</p>
                )}
                {step.approverRole && (
                  <p>{t('Who decides: {who}', { who: t(approverName[step.approverRole]) })}</p>
                )}
                {step.evidence && (
                  <p>{t('Done when: {what}', { what: t(evidenceName[step.evidence]) })}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </>
    );
  }
  const spec = snapshot.spec;
  const classes = spec.context.allowed_scopes.flatMap((scope) => {
    const match = /^data\.(public|internal|confidential|restricted)\.read$/.exec(scope);
    return match?.[1] ? [match[1]] : [];
  });
  const sourceIds = spec.context.allowed_scopes.flatMap((scope) => {
    const match = /^knowledge\.([0-9a-f-]{36})\.read$/i.exec(scope);
    return match?.[1] ? [match[1]] : [];
  });
  const output = t(
    spec.output.schema_ref === 'schemas/markdown-brief.schema.json'
      ? 'A brief with sources'
      : spec.output.schema_ref === 'schemas/structured-report.schema.json'
        ? 'A structured report with sources'
        : 'The shape set out in the technical details',
  );
  return (
    <>
      <h3>{t('What a good result contains')}</h3>
      <p>{spec.objective}</p>
      <dl className="details">
        <div>
          <dt>{t('Result format')}</dt>
          <dd>{output}</dd>
        </div>
        <div>
          <dt>{t('Company memory')}</dt>
          <dd>
            {t(
              spec.context.memory_write_policy === 'none'
                ? 'Does not suggest new facts'
                : 'Suggests facts for a person to check',
            )}
          </dd>
        </div>
        <div>
          <dt>{t('Model quality')}</dt>
          <dd>
            {t(
              spec.model.quality_tier === 'economy'
                ? 'Economy'
                : spec.model.quality_tier === 'high'
                  ? 'High quality'
                  : 'Balanced',
            )}
          </dd>
        </div>
        <div>
          <dt>{t('If that model is unavailable')}</dt>
          <dd>
            {t(
              spec.model.fallback === 'disabled'
                ? 'It does not switch to another model'
                : 'It may switch to another model your organization has approved',
            )}
          </dd>
        </div>
        <div>
          <dt>{t('Most it may spend per run')}</dt>
          <dd>
            {t('USD {amount}, a ceiling rather than a charge', {
              amount: spec.execution.max_cost_usd,
            })}
          </dd>
        </div>
        <div>
          <dt>{t('Other limits per run')}</dt>
          <dd>
            {t(
              '{replies} model replies · {uses} ability uses · {tokens} tokens · {seconds} seconds',
              {
                replies: spec.execution.max_model_turns,
                uses: spec.execution.max_tool_calls,
                tokens: spec.execution.max_total_tokens,
                seconds: spec.execution.timeout_seconds,
              },
            )}
          </dd>
        </div>
        <div>
          <dt>{t('Hand-offs to other assistants')}</dt>
          <dd>
            {t('Up to {levels} levels deep', { levels: spec.execution.max_delegation_depth })}
          </dd>
        </div>
      </dl>
      <h3 className="gap-above-large">{t('What it may see')}</h3>
      {classes.length ? (
        <ul aria-label={t('Permitted data classes')}>
          {classes.map((value) => (
            <li key={value}>
              <ClassificationBadge value={value} t={t} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('No company information beyond the work it is given.')}</p>
      )}
      {sourceIds.length ? (
        <ul aria-label={t('Selected knowledge sources')}>
          {sourceIds.map((id) => (
            <li key={id}>
              {sourceNames[id.toLowerCase()] ?? t('A source you cannot see. Its name is hidden.')}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('Not limited to particular Knowledge sources.')}</p>
      )}
      <p className="muted">
        <small>
          {t('Each person’s current access is checked again whenever it reads anything.')}
        </small>
      </p>
      <h3 className="gap-above">{t('What it may do')}</h3>
      {spec.tools.allow.length ? (
        <ul>
          {spec.tools.allow.map((tool) => (
            <li key={tool}>{toolName(tool, toolNames, t)}</li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('Read and answer only.')}</p>
      )}
      {spec.tools.deny && spec.tools.deny.length > 0 && (
        <>
          <h3 className="gap-above">{t('Never allowed')}</h3>
          <ul>
            {spec.tools.deny.map((tool) => (
              <li key={tool}>{toolName(tool, toolNames, t)}</li>
            ))}
          </ul>
        </>
      )}
      <h3 className="gap-above">{t('Skills it follows')}</h3>
      <SkillList t={t} skills={skills} />
      <details>
        <summary>{t('Full instructions')}</summary>
        <pre>{spec.instructions}</pre>
      </details>
      <p className="muted gap-above">
        <small>
          {t(
            'Your organization’s current model, access and budget settings still apply when it runs.',
          )}
        </small>
      </p>
    </>
  );
}
