import 'server-only';
import { idSchema } from '@ensemus/application';
import { WORK_STATES } from '@ensemus/domain/work-unit';
import { z } from 'zod';

// What the API takes to list and to make work, for a signed-in person and for an API key alike (API-10, ADR-076).

export const workListQuery = z.object({
  status: z.enum(WORK_STATES).optional(),
  cursor: z.string().min(1).max(512).optional(),
});

export const createWorkBody = z.strictObject({
  title: z.string().trim().min(1).max(300),
  objective: z.string().trim().min(1).max(10_000),
  project_id: idSchema.nullable().optional(),
  due_at: z.iso.datetime({ offset: true }).nullable().optional(),
  completion_criteria: z
    .strictObject({
      artifact_exists: z.boolean().optional(),
      reviewer_approved: z.boolean().optional(),
      // The service refuses this unless the tenant has a connection that can act (ADR-027 D6).
      external_receipt: z.boolean().optional(),
    })
    .optional(),
});

const CRITERIA = ['artifact_exists', 'reviewer_approved', 'external_receipt'] as const;

/** The same, as the service takes it. */
export function newWorkFrom(body: z.output<typeof createWorkBody>) {
  const required = body.completion_criteria;
  return {
    title: body.title,
    objective: body.objective,
    // The service holds the real list, and decides whether this tenant may ask for each one.
    completionCriteria: CRITERIA.filter((kind) => required?.[kind]).map((kind) => ({ kind })),
    ...(body.project_id ? { projectId: body.project_id } : {}),
    ...(body.due_at ? { dueAt: new Date(body.due_at) } : {}),
  };
}
