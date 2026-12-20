// A workflow from plain words (ADR-048). A person describes a process; an assistant, in an ordinary run with
// every limit and approval a run has, saves a workflow as a draft file; the person then turns that file into
// a Studio draft. The web tier never calls a model, and no worker writes a Studio draft: the draft is made by
// the person's own click, in their own Studio session, through the same creation and compiler as any draft.
import type { AppDatabase, TenantContext } from '@ensemus/database';
import { withTenantTx } from '@ensemus/database';
import { processGraphSchema } from '@ensemus/contracts/studio';
import {
  compileProcessGraph,
  type GraphIssue,
  type ProcessGraph,
} from '@ensemus/domain/process-spec';
import { canProduct } from '@ensemus/domain/product-policy';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { readArtifact, type ObjectStore } from '../artifacts';
import { AppError } from '../errors';
import { idSchema } from '../ids';
import { createWorkUnit } from '../work';
import { sendAssistantMessage } from '../ai/run-control';
import { createProcessDraftInTx } from './process-specs';

/** A saved workflow file is small; anything larger is not one. */
export const DESCRIBED_GRAPH_MAX_BYTES = 256 * 1024;

/**
 * What the assistant is asked for, after the person's own words. Only steps that name no assistant and no
 * tool, so the draft needs nothing from a catalog, and every approval names who decides.
 */
export const DESCRIBED_PROCESS_FORMAT = [
  'Turn the process above into a workflow draft and save it as a draft file named workflow.json.',
  'The file holds one JSON object and nothing else: {"schemaVersion":1,"nodes":[...],"edges":[...]}.',
  'Each node is {"id","kind","label","x","y"}. id: letters, digits, - or _, up to 64. label: plain words, up to 120 characters.',
  'kind is one of: start, work_item, human_approval, evidence_check, end. Use exactly one start and at least one end.',
  'A human_approval node also has "approverRole":"process_owner". An evidence_check node also has "evidence":"artifact_attached" or "reviewer_approved".',
  'Lay the steps out left to right: x = 40 + 180 × step number, y = 120. Each edge is {"from","to"} using node ids, with no loops.',
  'Use no other kinds and no other fields. Do not send anything to anyone.',
].join('\n');

export const describedProcessInput = z.strictObject({
  description: z.string().trim().min(10).max(3000),
  agentVersionId: idSchema,
});

const firstLine = (text: string) => {
  const line = text.split('\n')[0]!.trim();
  return line.length > 80 ? `${line.slice(0, 79)}…` : line;
};

function assertAuthor(context: TenantContext) {
  if (context.actorType !== 'user' || !canProduct(context.role, 'studio.author'))
    throw new AppError('FORBIDDEN');
}

/**
 * Makes a piece of work holding the description, then says it to the chosen assistant (ADR-046). If the
 * assistant cannot start, the work stays with the description in it, and the person can try again from its
 * chat page.
 */
export async function requestDescribedProcess(
  database: AppDatabase,
  context: TenantContext,
  raw: unknown,
): Promise<{ workUnitId: string; runId: string }> {
  assertAuthor(context);
  const input = describedProcessInput.safeParse(raw);
  if (!input.success) throw new AppError('INVALID_INPUT');
  const work = await createWorkUnit(database, context, {
    title: `Workflow draft: ${firstLine(input.data.description)}`,
    objective: input.data.description,
    classification: 'internal',
    completionCriteria: [{ kind: 'artifact_exists' }],
  });
  const run = await sendAssistantMessage(database, context, {
    workUnitId: work.id,
    agentVersionId: input.data.agentVersionId,
    message: `${input.data.description}\n\n${DESCRIBED_PROCESS_FORMAT}`,
  });
  return { workUnitId: work.id, runId: run.id };
}

export type DescribedGraph =
  | { ok: true; graph: ProcessGraph; issues: readonly GraphIssue[] }
  | { ok: false; reason: 'NOT_JSON' | 'NOT_A_WORKFLOW' | 'TOO_LARGE' };

/**
 * Reads a workflow out of a file's text. Tolerates a code fence around it, and nothing else: the object has
 * to pass the Studio's own schema. Its issues are what the compiler says without a catalog.
 */
export function graphFromText(text: string): DescribedGraph {
  if (Buffer.byteLength(text) > DESCRIBED_GRAPH_MAX_BYTES)
    return { ok: false, reason: 'TOO_LARGE' };
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return { ok: false, reason: 'NOT_JSON' };
  let value: unknown;
  try {
    value = JSON.parse(text.slice(start, end + 1));
  } catch {
    return { ok: false, reason: 'NOT_JSON' };
  }
  const parsed = processGraphSchema.safeParse(value);
  if (!parsed.success) return { ok: false, reason: 'NOT_A_WORKFLOW' };
  const graph = parsed.data as ProcessGraph;
  const { issues } = compileProcessGraph(
    graph,
    { classification: 'internal', agentDefinitionIds: new Set(), toolIds: new Set() },
    (canonical) => createHash('sha256').update(canonical).digest('hex'),
  );
  return {
    ok: true,
    graph,
    issues: issues.filter(
      (issue) => issue.code !== 'UNKNOWN_TOOL' && issue.code !== 'UNKNOWN_AGENT',
    ),
  };
}

const fileInput = z.strictObject({ workUnitId: idSchema, artifactId: idSchema });

/** Reads the saved file as the person, with every check reading any file has. */
export async function previewDescribedDraft(
  database: AppDatabase,
  store: ObjectStore,
  context: TenantContext,
  raw: unknown,
): Promise<DescribedGraph & { fileName?: string }> {
  assertAuthor(context);
  const input = fileInput.safeParse(raw);
  if (!input.success) throw new AppError('NOT_FOUND');
  const file = await readArtifact(database, store, context, input.data);
  if (file.body.length > DESCRIBED_GRAPH_MAX_BYTES) return { ok: false, reason: 'TOO_LARGE' };
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(file.body);
  } catch {
    return { ok: false, reason: 'NOT_JSON' };
  }
  return { ...graphFromText(text), fileName: file.name };
}

/**
 * Makes the Studio draft from the file as it is now, read again here and never taken from the form. The
 * draft starts with the issues the Studio shows for any draft, and is reviewed and published as any other.
 */
export async function useDescribedDraft(
  database: AppDatabase,
  store: ObjectStore,
  context: TenantContext,
  raw: { workUnitId: string; artifactId: string; name: unknown },
): Promise<{ draftId: string }> {
  assertAuthor(context);
  const name = z.string().trim().min(1).max(120).safeParse(raw.name);
  if (!name.success) throw new AppError('INVALID_INPUT');
  const read = await previewDescribedDraft(database, store, context, {
    workUnitId: raw.workUnitId,
    artifactId: raw.artifactId,
  });
  if (!read.ok) throw new AppError('INVALID_INPUT');
  const { id } = await withTenantTx(database, context, (tx) =>
    createProcessDraftInTx(
      tx,
      context,
      { name: name.data, classification: 'internal', graph: read.graph },
      'DESCRIBED',
    ),
  );
  return { draftId: id };
}
