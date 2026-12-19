'use client';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelect } from '@/components/ui/native-select';

import { useActionState, useEffect, useId, useRef } from 'react';
import type { AgentDraftView } from '@ensemus/application/agent-drafts';
import type { SkillChoice } from '@ensemus/application/ai-agent-skills';
import type { ToolFacts } from '@ensemus/domain/agent-draft';
import { usdTextFromMicros } from '@ensemus/domain/agent-draft';
import type { StudioFormState } from '@/lib/studio-input';
import { saveAgentDraftAction } from '@/server/studio-actions';
import { useText } from '@/components/words';
import { phrase } from '@/lib/text';
import { ErrorNotice } from '../ui';
import { SubmitButton } from '../submit-button';
import { type AbilityWords, toolGroups, toolWords } from './tool-words';

/** A new assistant starts able to leave its result somewhere (ADR-041 D4). Anyone can untick it. */
const KEEPS_RESULT = ['artifact.draft.create'];

/** Who may see a source, in other languages. In English the stored word reads well as it is. */
const SOURCE_CLASS: Record<string, string> = {
  public: phrase('Public'),
  internal: phrase('Internal'),
  confidential: phrase('Confidential'),
  restricted: phrase('Restricted'),
};

export function AgentForm({
  organizationId,
  draft,
  ownerMembershipId,
  people,
  sources,
  tools,
  skills = [],
  requestKey,
  abilities,
}: {
  organizationId: string;
  draft?: AgentDraftView;
  ownerMembershipId: string;
  people: readonly { id: string; name: string }[];
  sources: readonly { id: string; title: string; classification: string }[];
  tools: readonly ToolFacts[];
  /** Published skills it may follow (ADR-042). The section is left out when there are none. */
  skills?: readonly SkillChoice[];
  requestKey: string;
  /** The words of the abilities in the person's language. Absent in English. */
  abilities?: AbilityWords | undefined;
}) {
  const t = useText('assistant-form');
  const ability = (tool: ToolFacts) => abilities?.tools[tool.id] ?? toolWords(tool);
  const [state, action] = useActionState<StudioFormState, FormData>(saveAgentDraftAction, {}),
    prefix = useId(),
    error = useRef<HTMLDivElement>(null),
    a = draft?.answers;
  useEffect(() => {
    if (state.code) error.current?.focus();
  }, [state]);
  const value = (name: string, initial = '') => state.values?.[name]?.[0] ?? initial;
  const chosen = (name: string, id: string, initial: readonly string[]) =>
    state.values ? (state.values[name]?.includes(id) ?? false) : initial.includes(id);
  const missingSources = (state.values?.knowledgeSourceIds ?? a?.knowledgeSourceIds ?? []).filter(
    (id) => !sources.some((source) => source.id === id),
  );
  const missingTools = (state.values?.toolIds ?? a?.toolIds ?? []).filter(
    (id) => !tools.some((tool) => tool.id === id),
  );
  const missingSkills = (state.values?.skillVersionIds ?? a?.skillVersionIds ?? []).filter(
    (id) => !skills.some((skill) => skill.skillVersionId === id),
  );
  const ceiling = a?.dataClasses.includes('confidential')
    ? 'confidential'
    : a?.dataClasses.includes('internal')
      ? 'internal'
      : 'public';
  const ceilingValue = value('dataCeiling', a ? ceiling : 'internal'),
    autonomyValue = value('autonomy', a?.autonomy ?? 'suggest_only');
  function number(
    name: string,
    label: string,
    initial: number | undefined,
    min: number,
    max: number,
    help?: string,
  ) {
    const id = `${prefix}-${name}`;
    return (
      <Label htmlFor={id}>
        <span id={`${id}-label`}>{label}</span>
        {help && <small id={`${id}-help`}>{help}</small>}
        <Input
          id={id}
          name={name}
          type="number"
          min={min}
          max={max}
          step="1"
          required
          defaultValue={value(name, initial === undefined ? '' : String(initial))}
          aria-labelledby={`${id}-label`}
          aria-describedby={help ? `${id}-help` : undefined}
        />
      </Label>
    );
  }
  return (
    <form action={action} className="card fields form-width">
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="requestKey" value={requestKey} />
      {draft && (
        <>
          <input type="hidden" name="draftId" value={draft.id} />
          <input type="hidden" name="version" value={draft.version} />
        </>
      )}
      <div ref={error} tabIndex={-1}>
        <ErrorNotice code={state.code} message={state.message} />
      </div>
      <h2>{t('What it is for', undefined, 'assistant')}</h2>
      <Label htmlFor={`${prefix}-name`}>
        <span id={`${prefix}-name-label`}>{t('Assistant name')}</span>
        <small id={`${prefix}-name-help`}>{t('A short name your team will recognise.')}</small>
        <Input
          id={`${prefix}-name`}
          name="name"
          required
          maxLength={120}
          aria-labelledby={`${prefix}-name-label`}
          aria-describedby={`${prefix}-name-help`}
          defaultValue={value('name', draft?.name)}
        />
      </Label>
      <Label htmlFor={`${prefix}-role`}>
        {t('What should it help with?')}
        <Textarea
          id={`${prefix}-role`}
          name="role"
          required
          rows={3}
          maxLength={2000}
          defaultValue={value('role', a?.role)}
        />
      </Label>
      <Label htmlFor={`${prefix}-outcome`}>
        {t('What should a good result contain?')}
        <Textarea
          id={`${prefix}-outcome`}
          name="intendedOutcome"
          required
          rows={3}
          minLength={10}
          maxLength={1000}
          defaultValue={value('intendedOutcome', a?.intendedOutcome)}
        />
      </Label>
      <Label htmlFor={`${prefix}-owner`}>
        <span id={`${prefix}-owner-label`}>{t('Responsible person')}</span>
        <small id={`${prefix}-owner-help`}>
          {t('The person who answers for what this assistant does.')}
        </small>
        <NativeSelect
          id={`${prefix}-owner`}
          name="ownerMembershipId"
          aria-labelledby={`${prefix}-owner-label`}
          aria-describedby={`${prefix}-owner-help`}
          defaultValue={value('ownerMembershipId', a?.ownerMembershipId ?? ownerMembershipId)}
          disabled={Boolean(draft?.agentDefinitionId)}
        >
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </NativeSelect>
      </Label>
      {draft?.agentDefinitionId && (
        <>
          <input type="hidden" name="ownerMembershipId" value={a?.ownerMembershipId} />
          <p className="muted">
            {t(
              'A published assistant keeps its responsible person. To choose someone else, create a separate assistant.',
            )}
          </p>
        </>
      )}
      <Label htmlFor={`${prefix}-boundaries`}>
        <span id={`${prefix}-boundaries-label`}>{t('What must it avoid?')}</span>
        <small id={`${prefix}-boundaries-help`}>
          {t('One rule per line, such as “Never promise a delivery date”. Optional.')}
        </small>
        <Textarea
          id={`${prefix}-boundaries`}
          name="boundaries"
          rows={3}
          maxLength={10020}
          aria-labelledby={`${prefix}-boundaries-label`}
          aria-describedby={`${prefix}-boundaries-help`}
          defaultValue={value('boundaries', a?.boundaries.join('\n'))}
        />
      </Label>

      <div className="form-section">
        <h2>{t('What it may see')}</h2>
        <fieldset className="group">
          <legend>{t('Company information it may read')}</legend>
          <div className="choice-list">
            <Label className="choice">
              <input
                type="radio"
                name="dataCeiling"
                value="public"
                defaultChecked={ceilingValue === 'public'}
              />
              <strong>{t('Public only')}</strong>
              <small>{t('Material anyone outside the company could see.')}</small>
            </Label>
            <Label className="choice">
              <input
                type="radio"
                name="dataCeiling"
                value="internal"
                defaultChecked={ceilingValue === 'internal'}
              />
              <strong>{t('Up to internal')}</strong>
              <small>{t('Everyday company material your team shares among itself.')}</small>
            </Label>
            <Label className="choice">
              <input
                type="radio"
                name="dataCeiling"
                value="confidential"
                defaultChecked={ceilingValue === 'confidential'}
              />
              <strong>{t('Up to confidential')}</strong>
              <small>
                {t('Sensitive material. Someone other than you has to review this assistant.')}
              </small>
            </Label>
          </div>
          <small>
            {t(
              'Each person’s own access still applies when it runs. Restricted material is not offered here.',
            )}
          </small>
        </fieldset>
        <details open={missingSources.length > 0}>
          <summary>{t('Limit it to chosen Knowledge sources (optional)')}</summary>
          <fieldset className="group gap-above-small">
            <legend>{t('Only the sources you tick may be searched')}</legend>
            {missingSources.map((id, index) => (
              <Label className="check" key={id}>
                <input type="checkbox" name="knowledgeSourceIds" value={id} defaultChecked />
                <span>
                  {t('A saved source you can no longer see ({number}). Untick it to remove it.', {
                    number: index + 1,
                  })}
                </span>
              </Label>
            ))}
            {sources.length === 0 ? (
              <p className="muted">{t('There are no searchable sources you can read yet.')}</p>
            ) : (
              sources.map((source) => (
                <Label className="check" key={source.id}>
                  <input
                    type="checkbox"
                    name="knowledgeSourceIds"
                    value={source.id}
                    defaultChecked={chosen(
                      'knowledgeSourceIds',
                      source.id,
                      a?.knowledgeSourceIds ?? [],
                    )}
                  />
                  <span>
                    {source.title}{' '}
                    <small>
                      ·{' '}
                      {t.language === 'en'
                        ? source.classification
                        : t(SOURCE_CLASS[source.classification] ?? source.classification)}
                    </small>
                  </span>
                </Label>
              ))
            )}
            <small>{t('Up to 200 sources you can read are listed.')}</small>
          </fieldset>
        </details>
      </div>

      <div className="form-section">
        <h2>{t('What it may do')}</h2>
        <fieldset className="group">
          <legend>{t('Extra abilities')}</legend>
          <small>
            {t(
              'A run’s answer is deleted when the run ends. “Can prepare draft files” keeps the result with the work.',
            )}
          </small>
          {missingTools.length > 0 && (
            <div className="choice-list">
              {missingTools.map((id) => (
                <Label className="choice" key={id}>
                  <input type="checkbox" name="toolIds" value={id} defaultChecked />
                  <strong>{t('An ability that is no longer offered')}</strong>
                  <small>{t('Untick it to remove it before saving.')}</small>
                </Label>
              ))}
            </div>
          )}
          {toolGroups(tools).map((group) => {
            const choices = (
              <div className="choice-list">
                {group.tools.map((tool) => {
                  const [name, help] = ability(tool);
                  return (
                    <Label className="choice" key={tool.id}>
                      <input
                        type="checkbox"
                        name="toolIds"
                        value={tool.id}
                        defaultChecked={chosen('toolIds', tool.id, a?.toolIds ?? KEEPS_RESULT)}
                      />
                      <strong>{name}</strong>
                      <small>
                        {help}
                        {tool.requiresApproval ? ` ${t('A person approves each use.')}` : ''}
                      </small>
                    </Label>
                  );
                })}
              </div>
            );
            // Account abilities fold away until wanted; one already chosen keeps its group open.
            return group.title ? (
              <details
                key={group.key}
                open={group.tools.some((tool) => chosen('toolIds', tool.id, a?.toolIds ?? []))}
              >
                <summary>
                  {abilities?.groups[group.key] ?? group.title} ({group.tools.length})
                </summary>
                <div className="gap-above-small">{choices}</div>
              </details>
            ) : (
              <div key={group.key}>{choices}</div>
            );
          })}
          {(tools.length > 0 || missingTools.length > 0) && (
            <details>
              <summary>{t('Technical details')}</summary>
              <ul>
                {missingTools.map((id) => (
                  <li key={id}>
                    {t('No longer offered:')} <code>{id}</code>
                  </li>
                ))}
                {tools.map((tool) => (
                  <li key={tool.id}>
                    {ability(tool)[0]}: <code>{tool.id}</code>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </fieldset>
        {(skills.length > 0 || missingSkills.length > 0) && (
          <fieldset className="group">
            <legend>{t('Skills it follows')}</legend>
            <small>
              {t(
                'A skill adds reviewed instructions for how to do the work. It gives no extra ability or access. Up to five.',
              )}
            </small>
            <div className="choice-list">
              {missingSkills.map((id) => (
                <Label className="choice" key={id}>
                  <input type="checkbox" name="skillVersionIds" value={id} defaultChecked />
                  <strong>{t('A skill version that can no longer be used')}</strong>
                  <small>{t('Untick it to remove it before saving.')}</small>
                </Label>
              ))}
              {skills.map((skill) => (
                <Label className="choice" key={skill.skillVersionId}>
                  <input
                    type="checkbox"
                    name="skillVersionIds"
                    value={skill.skillVersionId}
                    defaultChecked={chosen(
                      'skillVersionIds',
                      skill.skillVersionId,
                      a?.skillVersionIds ?? [],
                    )}
                  />
                  <strong>
                    {skill.displayName} {skill.semver}
                  </strong>
                  <small>
                    {skill.summary ? `${skill.summary} ` : ''}
                    {t(
                      skill.maxClassification === 'confidential'
                        ? 'May be used with confidential information.'
                        : skill.maxClassification === 'internal'
                          ? 'A run stops if it reads confidential information.'
                          : 'A run stops if it reads anything but public information.',
                    )}
                  </small>
                </Label>
              ))}
            </div>
          </fieldset>
        )}
        <fieldset className="group">
          <legend>{t('How should it work?')}</legend>
          <div className="choice-list">
            <Label className="choice">
              <input
                type="radio"
                name="autonomy"
                value="suggest_only"
                defaultChecked={autonomyValue === 'suggest_only'}
              />
              <strong>{t('Make suggestions')}</strong>
              <small>{t('It answers and suggests; a person does the rest.')}</small>
            </Label>
            <Label className="choice">
              <input
                type="radio"
                name="autonomy"
                value="draft_for_review"
                defaultChecked={autonomyValue === 'draft_for_review'}
              />
              <strong>{t('Prepare drafts for review')}</strong>
              <small>{t('It writes a first version for a person to check.')}</small>
            </Label>
            <Label className="choice">
              <input
                type="radio"
                name="autonomy"
                value="act_with_approval"
                defaultChecked={autonomyValue === 'act_with_approval'}
              />
              <strong>{t('Propose actions for approval')}</strong>
              <small>
                {t('It lines up an action; nothing happens until a person approves it.')}
              </small>
            </Label>
          </div>
        </fieldset>
        <div className="studio-field-grid">
          <Label htmlFor={`${prefix}-output`}>
            {t('Result format')}
            <NativeSelect
              id={`${prefix}-output`}
              name="outputFormat"
              defaultValue={value('outputFormat', a?.outputFormat ?? 'markdown_brief')}
            >
              <option value="markdown_brief">{t('A brief with sources')}</option>
              <option value="structured_report">{t('A structured report with sources')}</option>
            </NativeSelect>
          </Label>
          <Label htmlFor={`${prefix}-memory`}>
            {t('Company memory')}
            <NativeSelect
              id={`${prefix}-memory`}
              name="memoryWrite"
              defaultValue={value('memoryWrite', a?.memoryWrite ?? 'none')}
            >
              <option value="none">{t('Do not suggest new facts')}</option>
              <option value="propose_only">{t('Suggest facts for a person to check')}</option>
            </NativeSelect>
          </Label>
        </div>
      </div>

      <div className="form-section">
        <h2>{t('Limits for each run')}</h2>
        <p className="muted">
          {t(
            'Each run stops when it reaches any of these. Saving or rehearsing a draft costs nothing.',
          )}
        </p>
        <div className="studio-field-grid">
          <Label htmlFor={`${prefix}-cost`}>
            {t('Most it may spend per run (USD)')}
            <Input
              id={`${prefix}-cost`}
              name="maxCostUsd"
              inputMode="decimal"
              required
              pattern="[0-9]+([.][0-9]{1,6})?"
              defaultValue={value(
                'maxCostUsd',
                a?.maxCostMicros ? usdTextFromMicros(a.maxCostMicros) : '',
              )}
            />
          </Label>
          <Label htmlFor={`${prefix}-quality`}>
            {t('Model quality')}
            <NativeSelect
              id={`${prefix}-quality`}
              name="qualityTier"
              defaultValue={value('qualityTier', a?.qualityTier ?? 'balanced')}
            >
              <option value="economy">{t('Economy')}</option>
              <option value="balanced">{t('Balanced')}</option>
              <option value="high">{t('High', undefined, 'quality')}</option>
            </NativeSelect>
          </Label>
          {number(
            'maxTurns',
            t('Most model replies'),
            a?.maxTurns,
            1,
            100,
            t('One reply from the AI model.'),
          )}
          {number(
            'maxToolCalls',
            t('Most ability uses'),
            a?.maxToolCalls,
            0,
            500,
            t('Each time it uses an ability above.'),
          )}
          {number(
            'maxTotalTokens',
            t('Most text read and written (tokens)'),
            a?.maxTotalTokens,
            1,
            100000000,
            t('Tokens measure the text a model reads and writes.'),
          )}
          {number(
            'timeoutSeconds',
            t('Longest running time (seconds)'),
            a?.timeoutSeconds,
            1,
            86400,
          )}
        </div>
      </div>
      <div className="form-section">
        <div className="row">
          <SubmitButton working={t('Saving draft')}>
            {t(draft ? 'Save changes' : 'Create draft')}
          </SubmitButton>
        </div>
        <small>
          {t(
            'Next you rehearse it with made-up examples, then ask a colleague to review it. Publishing it later does not start it.',
          )}
        </small>
      </div>
    </form>
  );
}
