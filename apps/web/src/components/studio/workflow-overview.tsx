import type { GraphIssue, ProcessGraph } from '@ensemus/domain/process-spec';
import {
  WORKFLOW_KIND_NAMES,
  WORKFLOW_ISSUES,
  WORKFLOW_APPROVER_NAMES,
  WORKFLOW_EVIDENCE_NAMES,
  workflowPointLabel,
  type WorkflowChoices,
} from '@/lib/process-studio-present';
import { ENGLISH, type Text } from '@/lib/text';

export function WorkflowIssues({
  graph,
  issues,
  t = ENGLISH,
}: {
  graph: ProcessGraph;
  issues: readonly GraphIssue[];
  t?: Text;
}) {
  return issues.length ? (
    <>
      <p>{t('Fix these before you rehearse it:')}</p>
      <ul aria-label={t('Workflow compilation issues')}>
        {issues.map((issue, index) => (
          <li key={index}>
            <strong>
              {issue.nodeId ? workflowPointLabel(graph, issue.nodeId, t) : t('Workflow')}:{' '}
            </strong>
            {t(WORKFLOW_ISSUES[issue.code])}
          </li>
        ))}
      </ul>
    </>
  ) : (
    <p>
      {t('The steps and their links pass every check. Rehearse it next, then ask for a review.')}
    </p>
  );
}

/** The saved points in editing order, each with what it waits for and what it needs. */
export function WorkflowOverview({
  graph,
  choices,
  t = ENGLISH,
}: {
  graph: ProcessGraph;
  choices: WorkflowChoices;
  t?: Text;
}) {
  const names = (ids: readonly string[]) =>
    ids.map((id) => workflowPointLabel(graph, id, t)).join('; ');
  return (
    <ol className="list" aria-label={t('Saved workflow points')}>
      {graph.nodes.map((node, index) => {
        const before = graph.edges.filter((e) => e.to === node.id).map((e) => e.from),
          after = graph.edges.filter((e) => e.from === node.id).map((e) => e.to),
          assistant = choices.agents?.find((a) => a.id === node.agentDefinitionId)?.name,
          action = choices.tools?.find((tool) => tool.id === node.toolId)?.name;
        return (
          <li key={`${node.id}-${index}`} className="block">
            <strong>{workflowPointLabel(graph, node.id, t)}</strong>
            <br />
            <small>
              {t(WORKFLOW_KIND_NAMES[node.kind])}
              {before.length ? ` · ${t('Waits for {steps}', { steps: names(before) })}` : ''}
              {after.length > 1
                ? ` · ${t('Then {steps}, at the same time', { steps: names(after) })}`
                : ''}
            </small>
            {node.kind === 'agent_task' && (
              <p className="gap-above-small">
                {assistant === undefined
                  ? t(
                      'Assistant: the chosen assistant is no longer offered. Choose a published one before moving on.',
                    )
                  : t('Assistant: {name}', { name: assistant })}
              </p>
            )}
            {node.kind === 'external_action' && (
              <p className="gap-above-small">
                {action === undefined
                  ? t('Action: the chosen action is no longer available.')
                  : t('Action: {name}', { name: action })}{' '}
                <span className="muted">
                  {t('When it runs, it needs a working connection and a person’s approval.')}
                </span>
              </p>
            )}
            {node.kind === 'human_approval' && (
              <p className="gap-above-small">
                {node.approverRole
                  ? t('Who decides: {who}', { who: t(WORKFLOW_APPROVER_NAMES[node.approverRole]) })
                  : t('Who decides: not chosen yet')}
              </p>
            )}
            {node.kind === 'evidence_check' && (
              <p className="gap-above-small">
                {node.evidence
                  ? t('Done when: {check}', { check: t(WORKFLOW_EVIDENCE_NAMES[node.evidence]) })
                  : t('Done when: not chosen yet')}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
