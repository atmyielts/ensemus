import 'server-only';
import { entitledSkillFeatureGate } from '@ensemus/application';
import { createEntitlementChecker } from '@ensemus/application/saas/entitlements';
import type { TenantContext } from '@ensemus/database';
import type { SkillFeature } from '@ensemus/application';
import type { FeatureOff, HiddenArea } from '@/lib/feature-off';
import { getRuntime } from './runtime';
import { loadSandboxCeilings, loadSkillFeatures, loadSaasConfig } from '@ensemus/config';

// The web tier's view of M11B's settings (ADR-034). It can read what a deployment turned on, and the limits a
// run would get. It has no runner address, no runner token and no review keys, because it needs none of them:
// it stores bytes and writes rows, and a worker does everything else.

let gate: ReturnType<typeof entitledSkillFeatureGate> | undefined;
let ceilings: ReturnType<typeof loadSandboxCeilings> | undefined;

/** Operator admission and the current commercial entitlement must both permit a new package. */
export function getSkillFeatureGate() {
  if (!gate) {
    const { app } = getRuntime();
    gate = entitledSkillFeatureGate(
      loadSkillFeatures(),
      createEntitlementChecker(app, loadSaasConfig().billingEnabled),
    );
  }
  return gate;
}

/** Why a feature is off for this company, or null while it is on. The server's setting is asked first. */
export async function skillFeatureOff(
  context: TenantContext,
  feature: SkillFeature,
): Promise<FeatureOff | null> {
  if (!loadSkillFeatures()[feature]) return 'not_turned_on';
  return (await getSkillFeatureGate().isEnabled(context, feature)) ? null : 'not_in_plan';
}

/** Areas with nothing to do in them on this server. The menus leave these out. */
export function hiddenAreas(): ReadonlySet<HiddenArea> {
  const features = loadSkillFeatures();
  const hidden = new Set<HiddenArea>();
  if (!features.skill_catalog && !features.marketplace) hidden.add('skills');
  if (!getRuntime().config.connectorsEnabled) hidden.add('connections');
  return hidden;
}

export function getSandboxCeilings() {
  ceilings ??= loadSandboxCeilings();
  return ceilings;
}
