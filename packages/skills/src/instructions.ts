// The reviewed instructions of a declarative skill, for an agent that names it (ADR-042). Worker-only, like
// all bundle parsing. Every byte is checked against what was published before one is used, and any
// mismatch at all gives null, never a reason a prompt could carry.
import { createHash } from 'node:crypto';
import { TextDecoder } from 'node:util';
import { parseSkillBundle } from './bundle';
import { keyIdOf, verifySkillSignature } from './signature';

/** The most text one skill's instructions may add to a prompt. Longer is refused, never cut. */
export const MAX_SKILL_INSTRUCTION_CHARS = 8_000;

/** What the database says was published. Nothing in the bundle is trusted until it matches all of it. */
export type PublishedSkill = {
  digest: string;
  bundleSha256: string;
  signerKeyId: string;
  signerKey: Buffer;
  signature: Buffer;
};

const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });

export function readDeclarativeInstructions(
  bytes: Buffer,
  published: PublishedSkill,
): string | null {
  if (createHash('sha256').update(bytes).digest('hex') !== published.bundleSha256) return null;
  const parsed = parseSkillBundle(bytes);
  if (!parsed.ok) return null;
  const { bundle, manifest, files, digest } = parsed.parsed;
  const signature = Buffer.from(bundle.signature.value_base64, 'base64');
  if (
    digest !== published.digest ||
    bundle.signature.key_id !== published.signerKeyId ||
    !signature.equals(published.signature) ||
    keyIdOf(published.signerKey) !== published.signerKeyId ||
    !verifySkillSignature({ digest, signature, publicKey: published.signerKey })
  )
    return null;
  // A sandbox skill runs code. Only its text is ever used here, and only for a declarative one.
  if (manifest.execution.kind !== 'declarative') return null;
  const file = files.get(manifest.instructions);
  if (!file) return null;
  let text: string;
  try {
    text = decoder.decode(file).trim();
  } catch {
    return null;
  }
  if (text.length === 0 || text.length > MAX_SKILL_INSTRUCTION_CHARS) return null;
  return text;
}
