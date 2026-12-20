'use client';
import { Card } from '@/components/ui/card';

import { useEffect, useState, type MouseEvent } from 'react';
import type { ProcessDraftView } from '@ensemus/application/process-specs';
import type { GraphLayout, MapNode } from '@/lib/graph-layout';
import { WORKFLOW_KIND_NAMES, WORKFLOW_ISSUES } from '@/lib/process-studio-present';
import type { Text } from '@/lib/text';
import { useText } from '../words';
import { WorkflowIssues } from './workflow-overview';
import { useWorkflowEditor } from './workflow-editor-state';
import { RemoveWorkflowConnection } from './workflow-connection-form';
import styles from './workflow-map.module.css';
const pointLabel = (node: MapNode, t: Text) =>
  node.label.trim().replace(/\s+/gu, ' ') || t('Unnamed saved point');
const nodeName = (node: MapNode, t: Text) =>
  t('Point {number}: {name}', { number: node.index + 1, name: pointLabel(node, t) });
// Preserve actual word boundaries in SVG text without inserting spaces into wrapped long words.
function labelLines(node: MapNode, t: Text) {
  const label = pointLabel(node, t);
  let cursor = 0;
  return node.lines.map((line) => {
    cursor += line.length;
    const space = label[cursor] === ' ';
    if (space) cursor++;
    return `${line}${space ? ' ' : ''}`;
  });
}
function kindName(node: MapNode, t: Text) {
  return node.kind !== null && Object.hasOwn(WORKFLOW_KIND_NAMES, node.kind)
    ? t(WORKFLOW_KIND_NAMES[node.kind as keyof typeof WORKFLOW_KIND_NAMES])
    : t('Unrecognized point type');
}
function edgeName(layout: GraphLayout, identity: string | null, t: Text) {
  if (identity === null) return t('An endpoint needs review');
  const nodes = layout.nodes.filter((node) => node.id === identity);
  return nodes.length === 1 && nodes[0]
    ? nodeName(nodes[0], t)
    : nodes.length
      ? t('A duplicated point identity')
      : t('A missing point');
}
const reviewText = (node: MapNode, hasIssue: boolean, t: Text) =>
  node.duplicate
    ? t('Review duplicated identity')
    : node.cyclic
      ? t('Review looping connections')
      : !node.knownKind
        ? t('Review point type')
        : node.unresolved
          ? t('Review missing connections')
          : hasIssue
            ? t('Review saved settings')
            : new Set(node.incoming).size > 1
              ? t('Waits for all earlier points')
              : new Set(node.outgoing).size > 1
                ? t('Continues along every path')
                : t('Go to its edit form');
export function WorkflowMap({
  draft,
  layout,
  id,
  editHref,
  editing = false,
  readOnly = false,
  organizationId,
  repairKey,
}: {
  draft: ProcessDraftView;
  layout: GraphLayout;
  id: string;
  editHref: string;
  editing?: boolean;
  readOnly?: boolean;
  organizationId: string;
  repairKey?: string;
}) {
  const t = useText('workflow');
  const editor = useWorkflowEditor(),
    saved = editor?.draft.id === draft.id ? editor.draft : draft,
    picture = editor?.draft.id === draft.id ? editor.layout : layout,
    [selected, setSelected] = useState(''),
    listId = `${id}-points`,
    heading = `${id}-heading`,
    description = `${id}-help`,
    arrow = `${id}-arrow`,
    loopArrow = `${id}-loop-arrow`;
  const targetHref = (node: MapNode) =>
    editing ? `#${node.editTarget}` : `${editHref}#${node.editTarget}`;
  const reveal = (target: string) => {
    const element = document.getElementById(target);
    element?.closest('details')?.setAttribute('open', '');
    if (element instanceof HTMLElement) element.focus({ preventScroll: true });
    setSelected(target);
  };
  useEffect(() => {
    const changed = () => {
      let target: string;
      try {
        target = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return;
      }
      if (
        target === listId ||
        (editing && picture.nodes.some((node) => node.editTarget === target))
      )
        reveal(target);
    };
    changed();
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, [editing, listId, picture]);
  const choose = (event: MouseEvent<Element>, target: string) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    if (editing || target === listId) reveal(target);
  };
  const Heading = editing ? 'h2' : 'h3',
    unresolved = picture.edges.filter((edge) => edge.issue),
    needsReview =
      saved.issues.length > 0 ||
      picture.hasCycles ||
      unresolved.length > 0 ||
      picture.nodes.some((node) => node.duplicate || !node.knownKind);
  return (
    <section className={styles.section} aria-labelledby={heading}>
      <div className={styles.heading}>
        <Heading id={heading}>{t('Workflow map')}</Heading>
        <a href={`#${listId}`} onClick={(event) => choose(event, listId)}>
          {t('Browse as a point list')}
        </a>
      </div>
      <p id={description} className="muted">
        {t(
          'Version {version}. Arrows show the order. Where a path splits, every branch carries on; where paths meet, the next point waits for all of them.',
          { version: saved.version },
        )}{' '}
        {readOnly ? t('This archived workflow can only be read.') : t('Choose a point to edit it.')}
      </p>
      {needsReview && (
        <p className="notice">
          {t(
            'Some points or links need your attention. They stay visible here, marked with a dashed outline, until you correct them.',
          )}
        </p>
      )}
      {picture.visual ? (
        <>
          <div
            className={styles.viewport}
            tabIndex={0}
            role="region"
            aria-label={t('Scrollable workflow map')}
            aria-describedby={description}
          >
            <svg
              className={styles.diagram}
              width={picture.width}
              height={picture.height}
              viewBox={`0 0 ${picture.width} ${picture.height}`}
              role="group"
              aria-label={t('Saved workflow connections')}
              aria-describedby={description}
            >
              <defs>
                <marker
                  id={arrow}
                  viewBox="0 0 6 6"
                  refX="6"
                  refY="3"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path className={styles.arrow} d="M 0 0 L 6 3 L 0 6 z" />
                </marker>
                <marker
                  id={loopArrow}
                  viewBox="0 0 6 6"
                  refX="6"
                  refY="3"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path className={styles.loopArrow} d="M 0 0 L 6 3 L 0 6 z" />
                </marker>
              </defs>
              <g aria-hidden="true">
                {picture.edges
                  .filter((edge) => !edge.issue)
                  .map((edge) => (
                    <path
                      key={edge.index}
                      data-workflow-edge={edge.index}
                      d={edge.path}
                      className={`${styles.edge}${edge.cyclic ? ` ${styles.loop}` : ''}`}
                      markerEnd={`url(#${edge.cyclic ? loopArrow : arrow})`}
                    >
                      <title>
                        {t(edge.cyclic ? '{from} to {to} — loop needs review' : '{from} to {to}', {
                          from: edgeName(picture, edge.from, t),
                          to: edgeName(picture, edge.to, t),
                        })}
                      </title>
                    </path>
                  ))}
              </g>
              {[...picture.nodes]
                .sort((a, b) => a.rank - b.rank || a.y - b.y || a.index - b.index)
                .map((node) => {
                  const issues = saved.issues.filter(
                      (issue) => issue.nodeId !== null && issue.nodeId === node.id,
                    ),
                    review =
                      node.duplicate ||
                      node.cyclic ||
                      node.unresolved ||
                      !node.knownKind ||
                      issues.length > 0,
                    caption =
                      readOnly && !review
                        ? t('Saved point')
                        : reviewText(node, issues.length > 0, t);
                  const contents = (
                    <>
                      <rect
                        className={`${styles.node}${review ? ` ${styles.needsReview}` : ''}`}
                        x={node.x}
                        y={node.y}
                        width={node.width}
                        height={node.height}
                      />
                      <text className={styles.small} x={node.x + 16} y={node.y + 23}>
                        {`${t('Point {number}', { number: node.index + 1 })} `}
                      </text>
                      <text className={styles.label} x={node.x + 16} y={node.y + 46}>
                        {labelLines(node, t).map((line, index) => (
                          <tspan x={node.x + 16} dy={index === 0 ? 0 : 22} key={index}>
                            {`${line}${index === node.lines.length - 1 ? ' ' : ''}`}
                          </tspan>
                        ))}
                      </text>
                      <text
                        className={styles.small}
                        x={node.x + 16}
                        y={node.y + node.lines.length * 22 + 48}
                      >
                        {`${kindName(node, t)} `}
                      </text>
                      <text
                        className={`${styles.small}${review ? ` ${styles.reviewLabel}` : ''}`}
                        x={node.x + 16}
                        y={node.y + node.lines.length * 22 + 68}
                      >
                        {caption}
                      </text>
                    </>
                  );
                  return readOnly ? (
                    <g
                      key={node.index}
                      data-workflow-point={node.index}
                      aria-label={`${nodeName(node, t)}. ${kindName(node, t)}. ${caption}.`}
                    >
                      {contents}
                    </g>
                  ) : (
                    <a
                      key={node.index}
                      data-workflow-point={node.index}
                      href={targetHref(node)}
                      className={`${styles.pointLink}${selected === node.editTarget ? ` ${styles.selected}` : ''}`}
                      aria-label={`${t('Edit {step}', { step: nodeName(node, t) })}. ${kindName(node, t)}. ${caption}.`}
                      aria-current={selected === node.editTarget ? 'location' : undefined}
                      onClick={(event) => choose(event, node.editTarget)}
                    >
                      {contents}
                    </a>
                  );
                })}
            </svg>
          </div>
          <div className={styles.legend} aria-label={t('Connection legend')}>
            <span className={styles.legendItem}>
              <span className={styles.legendLine} aria-hidden="true" />
              {t('Saved direction →')}
            </span>
            {picture.hasCycles && (
              <span className={styles.legendItem}>
                <span className={`${styles.legendLine} ${styles.legendLoop}`} aria-hidden="true" />
                {t('Loop to correct')}
              </span>
            )}
          </div>
        </>
      ) : (
        <p className="notice">
          {picture.oversized
            ? t('This workflow is too large to draw. Every point and link is listed below.')
            : t('There is nothing to draw yet. Add points and they appear here.')}
        </p>
      )}
      <details open={picture.oversized || !picture.nodes.length}>
        <summary>
          {t('All points and connections ({points} points, {connections} connections)', {
            points: picture.nodes.length,
            connections: picture.edges.length,
          })}
        </summary>
        <ul id={listId} tabIndex={-1} className="list" aria-label={t('Workflow map point list')}>
          {picture.nodes.map((node) => {
            const issues = saved.issues.filter(
              (issue) => issue.nodeId !== null && issue.nodeId === node.id,
            );
            return (
              <li key={node.index}>
                <div className="fields">
                  {readOnly ? (
                    <strong className={styles.pointName}>{nodeName(node, t)}</strong>
                  ) : (
                    <a
                      className={styles.pointName}
                      href={targetHref(node)}
                      onClick={(event) => choose(event, node.editTarget)}
                    >
                      {nodeName(node, t)}
                    </a>
                  )}
                  <p className="muted">{kindName(node, t)}</p>
                  <dl className="details">
                    <div>
                      <dt>{t('Before it (all must finish)')}</dt>
                      <dd>
                        {picture.edges
                          .filter((edge) => edge.to === node.id)
                          .map((edge) => edgeName(picture, edge.from, t))
                          .join('; ') || t('None')}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('After it (each carries on)')}</dt>
                      <dd>
                        {picture.edges
                          .filter((edge) => edge.from === node.id)
                          .map((edge) => edgeName(picture, edge.to, t))
                          .join('; ') || t('None')}
                      </dd>
                    </div>
                  </dl>
                  {(node.duplicate || node.cyclic || !node.knownKind || node.unresolved) && (
                    <p className="notice">{reviewText(node, issues.length > 0, t)}.</p>
                  )}
                  {issues.length > 0 && (
                    <ul>
                      {issues.map((issue, index) => (
                        <li key={index}>
                          {t(WORKFLOW_ISSUES[issue.code] ?? 'Review this saved point’s settings.')}
                        </li>
                      ))}
                    </ul>
                  )}
                  <details>
                    <summary>{t('Technical details')}</summary>
                    <p>
                      {t.parts('Identity: {identity}', {
                        identity: <code>{node.id ?? t('Not recorded')}</code>,
                      })}
                    </p>
                    <p>
                      {t.parts('Type: {type}', {
                        type: <code>{node.kind ?? t('Not recorded')}</code>,
                      })}
                    </p>
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
        <ol className={styles.connectionList} aria-label={t('Every saved workflow connection')}>
          {picture.edges.map((edge) => (
            <li key={edge.index}>
              <span>
                {edgeName(picture, edge.from, t)} → {edgeName(picture, edge.to, t)}
              </span>
              {edge.issue && (
                <p className="notice">
                  {edge.issue === 'ambiguous'
                    ? t(
                        'Two points share an identity, so it is unclear which one this link means. Sort out that group first.',
                      )
                    : t('One end of this link is missing. It has not been moved to another point.')}
                </p>
              )}
              {edge.cyclic && (
                <p className="notice">
                  {t('This link loops back. Remove the loop before rehearsing.')}
                </p>
              )}
              {edge.repeated && <p className="muted">{t('This link is saved twice.')}</p>}
              {editing &&
                edge.issue === 'missing' &&
                !picture.nodes.some((node) => node.id === edge.from || node.id === edge.to) &&
                edge.from !== null &&
                edge.to !== null && (
                  <RemoveWorkflowConnection
                    key={`${saved.version}:${edge.index}:${edge.from}:${edge.to}`}
                    requestKey={`${repairKey ?? id}:edge:${saved.version}:${edge.index}`}
                    organizationId={organizationId}
                    draftId={saved.id}
                    version={saved.version}
                    edge={{ index: edge.index, from: edge.from, to: edge.to }}
                  />
                )}
              <details>
                <summary>{t('Technical details')}</summary>
                <p>
                  {t.parts('From: {step}', { step: <code>{edge.from ?? t('Not recorded')}</code> })}
                </p>
                <p>
                  {t.parts('To: {step}', { step: <code>{edge.to ?? t('Not recorded')}</code> })}
                </p>
              </details>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
export function WorkflowMapChecks() {
  const t = useText('workflow');
  const editor = useWorkflowEditor();
  if (!editor) return null;
  return (
    <Card asChild>
      <section className="card fields" aria-labelledby="edit-workflow-checks">
        <h2 id="edit-workflow-checks">{t('Checks')}</h2>
        <WorkflowIssues graph={editor.draft.graph} issues={editor.draft.issues} t={t} />
        {!editor.draft.specSha256 && !editor.draft.issues.length && (
          <p className="notice">{t('Save the workflow again before you rehearse it.')}</p>
        )}
      </section>
    </Card>
  );
}
