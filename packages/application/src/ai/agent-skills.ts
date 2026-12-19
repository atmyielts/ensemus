// The skills an agent version names (ADR-042, FLAGGED FOR HUMAN SECURITY REVIEW). Checked when a version is
// published and again before every turn: a skill revoked, yanked or untrusted since then stops the run. Only
// declarative skills, whose reviewed instructions are text. The bundle's bytes are checked by the worker,
// which alone parses packages, so nothing here reads one.
import {
  marketplaceListings,
  skillPackages,
  skillVersions,
  trustedSigners,
  withTenantTx,
  type AppDatabase,
  type TenantContext,
  type Tx,
} from '@ensemus/database';
import { CLASSIFICATIONS, type AiClassification } from '@ensemus/domain/ai';
import { skillBundleObjectKey, skillUseDenial, type SkillUseFacts } from '@ensemus/domain/skill';
import { and, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from '../errors';
import { canonicalId } from '../ids';
import { requireSkillMember } from '../skill-access';

/** The most skills one version may name, so a prompt's fixed part stays small. */
export const MAX_AGENT_SKILLS = 5;

/** Everything the worker needs to check a skill's bytes, and nothing it could act on. */
export type AgentSkillFacts = {
  skillVersionId: string;
  name: string;
  semver: string;
  digest: string;
  bundleObjectKey: string;
  bundleSha256: string;
  signerKeyId: string;
  signerKey: Buffer;
  signature: Buffer;
  maxClassification: Exclude<AiClassification, 'restricted'>;
};

/** One skill version as it stands now, or null when it may not be used, for whatever reason. */
async function usableDeclarativeSkill(
  tx: Tx,
  organizationId: string,
  skillVersionId: string,
): Promise<AgentSkillFacts | null> {
  const [row] = await tx
    .select({
      version: skillVersions,
      name: skillPackages.name,
      packageState: skillPackages.state,
      origin: skillPackages.origin,
      signerState: trustedSigners.state,
      signerKey: trustedSigners.publicKey,
      listing: marketplaceListings,
    })
    .from(skillVersions)
    .innerJoin(
      skillPackages,
      and(
        eq(skillPackages.organizationId, skillVersions.organizationId),
        eq(skillPackages.id, skillVersions.packageId),
      ),
    )
    .leftJoin(
      trustedSigners,
      and(
        eq(trustedSigners.organizationId, skillVersions.organizationId),
        eq(trustedSigners.keyId, skillVersions.signerKeyId),
      ),
    )
    .leftJoin(
      marketplaceListings,
      and(
        eq(marketplaceListings.id, skillPackages.listingId),
        eq(marketplaceListings.digest, skillVersions.digest),
        eq(marketplaceListings.signature, skillVersions.signature),
        eq(marketplaceListings.signerKeyId, skillVersions.signerKeyId),
      ),
    )
    .where(
      and(eq(skillVersions.organizationId, organizationId), eq(skillVersions.id, skillVersionId)),
    );
  if (!row) return null;
  const { version } = row;
  const denial = skillUseDenial({
    state: version.state as SkillUseFacts['state'],
    origin: row.origin as SkillUseFacts['origin'],
    packageState: row.packageState as SkillUseFacts['packageState'],
    signerState: row.signerState as SkillUseFacts['signerState'],
    listingDelistMode:
      row.origin === 'marketplace' && !row.listing
        ? 'revoke'
        : ((row.listing?.delistMode ?? null) as SkillUseFacts['listingDelistMode']),
  });
  const signerKey = row.origin === 'tenant' ? row.signerKey : row.listing?.signerPublicKey;
  const ceiling = version.maxClassification;
  if (
    denial ||
    version.executionKind !== 'declarative' ||
    !version.semver ||
    !version.digest ||
    !version.signerKeyId ||
    !version.signature ||
    !signerKey ||
    !version.bundleSha256 ||
    (ceiling !== 'public' && ceiling !== 'internal' && ceiling !== 'confidential') ||
    version.bundleObjectKey !== skillBundleObjectKey(organizationId, version.id)
  )
    return null;
  return {
    skillVersionId: version.id,
    name: row.name,
    semver: version.semver,
    digest: version.digest,
    bundleObjectKey: version.bundleObjectKey,
    bundleSha256: version.bundleSha256,
    signerKeyId: version.signerKeyId,
    signerKey: Buffer.from(signerKey),
    signature: Buffer.from(version.signature),
    maxClassification: ceiling,
  };
}

/**
 * Each named skill, usable now, in the order named. Refuses the whole list if one is not, so a version never
 * runs with part of what it was published with. Publishing serializes with trust changes, as sandbox runs
 * do. A run only reads, every turn, so it takes no lock: a revocation that commits during one turn stops
 * the next.
 */
export async function readAgentSkillsInTx(
  tx: Tx,
  organizationId: string,
  skillVersionIds: readonly string[],
  options: { lockTrust: boolean },
): Promise<readonly AgentSkillFacts[]> {
  if (skillVersionIds.length === 0) return [];
  if (
    skillVersionIds.length > MAX_AGENT_SKILLS ||
    new Set(skillVersionIds.map((id) => id.toLowerCase())).size !== skillVersionIds.length
  )
    throw new AppError('SKILL_VERSION_NOT_USABLE');
  if (options.lockTrust) await tx.execute(sql`select skills.lock_trust()`);
  const found: AgentSkillFacts[] = [];
  for (const id of skillVersionIds) {
    const facts = await usableDeclarativeSkill(tx, organizationId, id.toLowerCase());
    if (!facts) throw new AppError('SKILL_VERSION_NOT_USABLE');
    found.push(facts);
  }
  return found;
}

/** A skill says the most sensitive class it may be used with. A run that has read more stops. */
export function skillAllowsClass(
  skill: Pick<AgentSkillFacts, 'maxClassification'>,
  runClass: AiClassification,
): boolean {
  return CLASSIFICATIONS.indexOf(runClass) <= CLASSIFICATIONS.indexOf(skill.maxClassification);
}

/** A skill a person may pick for an assistant: published, declarative and usable now. */
export type SkillChoice = {
  skillVersionId: string;
  name: string;
  displayName: string;
  semver: string;
  summary: string;
  maxClassification: AgentSkillFacts['maxClassification'];
};

/** The newest usable version of each published declarative skill here, for the Studio's list. */
export async function listSkillsForAgents(
  database: AppDatabase,
  context: TenantContext,
): Promise<readonly SkillChoice[]> {
  return withTenantTx(database, context, async (tx) => {
    await requireSkillMember(tx, context);
    const candidates = await tx
      .select({
        id: skillVersions.id,
        manifest: skillVersions.manifest,
        publishedAt: skillVersions.publishedAt,
      })
      .from(skillVersions)
      .where(
        and(
          eq(skillVersions.organizationId, context.organizationId),
          eq(skillVersions.state, 'published'),
          eq(skillVersions.executionKind, 'declarative'),
        ),
      )
      .orderBy(desc(skillVersions.publishedAt))
      .limit(MAX_LISTED_VERSIONS);
    const choices = new Map<string, SkillChoice>();
    for (const candidate of candidates) {
      const facts = await usableDeclarativeSkill(tx, context.organizationId, candidate.id);
      if (!facts || choices.has(facts.name)) continue;
      const manifest = listedManifest.safeParse(candidate.manifest);
      choices.set(facts.name, {
        skillVersionId: facts.skillVersionId,
        name: facts.name,
        displayName: manifest.success ? manifest.data.display_name : facts.name,
        semver: facts.semver,
        summary: manifest.success ? manifest.data.summary : '',
        maxClassification: facts.maxClassification,
      });
    }
    return [...choices.values()].sort((a, b) => a.displayName.localeCompare(b.displayName));
  });
}

/** A skill version an assistant names, for a person to read. */
export type NamedSkill = {
  skillVersionId: string;
  /** Null when this organization has no such version. */
  displayName: string | null;
  semver: string | null;
  /** Whether an assistant could follow it now. */
  usable: boolean;
};

/** The skills a draft, a rehearsal or a review names, in its order, usable or not. */
export async function describeAgentSkills(
  database: AppDatabase,
  context: TenantContext,
  skillVersionIds: readonly string[],
): Promise<readonly NamedSkill[]> {
  if (skillVersionIds.length === 0) return [];
  return withTenantTx(database, context, async (tx) => {
    await requireSkillMember(tx, context);
    const named: NamedSkill[] = [];
    for (const given of skillVersionIds) {
      const skillVersionId = canonicalId(given);
      const [row] = await tx
        .select({
          name: skillPackages.name,
          semver: skillVersions.semver,
          manifest: skillVersions.manifest,
        })
        .from(skillVersions)
        .innerJoin(
          skillPackages,
          and(
            eq(skillPackages.organizationId, skillVersions.organizationId),
            eq(skillPackages.id, skillVersions.packageId),
          ),
        )
        .where(
          and(
            eq(skillVersions.organizationId, context.organizationId),
            eq(skillVersions.id, skillVersionId),
          ),
        );
      const manifest = listedManifest.safeParse(row?.manifest);
      named.push({
        skillVersionId,
        displayName: manifest.success ? manifest.data.display_name : (row?.name ?? null),
        semver: row?.semver ?? null,
        usable: (await usableDeclarativeSkill(tx, context.organizationId, skillVersionId)) !== null,
      });
    }
    return named;
  });
}

/** Enough recent versions to find the newest of each skill an organization is likely to have. */
const MAX_LISTED_VERSIONS = 200;
/** Only the words a person reads. The rest of a manifest was checked when the version was uploaded. */
const listedManifest = z.object({
  display_name: z.string().max(120),
  summary: z.string().max(500),
});
