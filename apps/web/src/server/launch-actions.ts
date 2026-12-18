'use server';

import { createWorkUnit, idSchema, listWorkUnits } from '@ensemus/application';
import { createOrganization } from '@ensemus/database';
import { redirect } from 'next/navigation';
import { DEMO_SAMPLE_WORK, demoOrganizationName } from '@/lib/marketing/helpers';
import { requireActor } from './actor';
import { getRuntime } from './runtime';
import { requireTenant } from './tenant';

const errorCode = (error: unknown) =>
  error && typeof error === 'object' && 'code' in error ? String(error.code) : 'UNEXPECTED';

/**
 * Creates (or, sent again from the same form, reopens) a demo organization for the signed-in person,
 * named so it is plainly sample data, and gives it a few sample work items. It goes through the same
 * organization and work services as everything else, so tenancy, RLS and audit apply unchanged.
 */
export async function startDemoAction(form: FormData) {
  const actor = await requireActor();
  const { app, config, log } = getRuntime();
  const key = idSchema.safeParse(form.get('requestKey'));
  let target = '/demo?error=UNEXPECTED';
  try {
    const { organizationId } = await createOrganization(app, {
      userId: actor.userId,
      name: demoOrganizationName(new Date()),
      commercialMode: config.mode,
      ...(key.success ? { requestKey: key.data } : {}),
    });
    const { database, context } = await requireTenant(organizationId);
    const existing = await listWorkUnits(database, context, { limit: 1 });
    if (existing.items.length === 0) {
      for (const sample of DEMO_SAMPLE_WORK) {
        await createWorkUnit(database, context, {
          title: sample.title,
          objective: sample.objective,
          classification: 'internal',
          completionCriteria: [],
        });
      }
    }
    log.info('demo.opened', { organizationId, userId: actor.userId });
    target = `/o/${organizationId}/first-day`;
  } catch (error) {
    log.error('demo.open_failed', { errorCode: errorCode(error) });
  }
  redirect(target);
}
