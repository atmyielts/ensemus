import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { MAX_SKILL_INSTRUCTION_CHARS, readDeclarativeInstructions } from './instructions';
import { buildTestBundle, generateTestKey, type TestBundleOptions } from './testing';

const key = generateTestKey();
const other = generateTestKey();

function published(options: Partial<TestBundleOptions> = {}) {
  const built = buildTestBundle({ key, ...options });
  return {
    bytes: built.bytes,
    facts: {
      digest: built.digest,
      bundleSha256: createHash('sha256').update(built.bytes).digest('hex'),
      signerKeyId: key.keyId,
      signerKey: key.publicKey,
      signature: Buffer.from(built.bundle.signature.value_base64, 'base64'),
    },
  };
}

describe('readDeclarativeInstructions', () => {
  it('returns the reviewed text of a declarative skill that matches what was published', () => {
    const { bytes, facts } = published({ instructions: '  Summarize in three bullet points.\n' });
    expect(readDeclarativeInstructions(bytes, facts)).toBe('Summarize in three bullet points.');
  });

  it('refuses bytes that are not the ones published', () => {
    const { facts } = published();
    const changed = published({ instructions: 'Different words.' });
    expect(readDeclarativeInstructions(changed.bytes, facts)).toBeNull();
  });

  it('refuses a bundle whose signer is not the one on file', () => {
    const { bytes, facts } = published();
    expect(
      readDeclarativeInstructions(bytes, {
        ...facts,
        signerKey: other.publicKey,
      }),
    ).toBeNull();
    expect(readDeclarativeInstructions(bytes, { ...facts, signerKeyId: other.keyId })).toBeNull();
  });

  it('refuses a signature other than the published one, even a valid one', () => {
    const { bytes, facts } = published();
    expect(
      readDeclarativeInstructions(bytes, { ...facts, signature: Buffer.alloc(64, 1) }),
    ).toBeNull();
  });

  it('refuses a manifest changed after signing', () => {
    const tampered = buildTestBundle({
      key,
      tamper: (manifest) => ({ ...manifest, summary: 'Changed after signing.' }),
    });
    const sha = createHash('sha256').update(tampered.bytes).digest('hex');
    expect(
      readDeclarativeInstructions(tampered.bytes, {
        digest: tampered.digest,
        bundleSha256: sha,
        signerKeyId: key.keyId,
        signerKey: key.publicKey,
        signature: Buffer.from(tampered.bundle.signature.value_base64, 'base64'),
      }),
    ).toBeNull();
  });

  it('never uses the text of a sandbox skill', () => {
    const { bytes, facts } = published({ source: 'export default () => ({ sample: true });' });
    expect(readDeclarativeInstructions(bytes, facts)).toBeNull();
  });

  it('refuses instructions that are empty, too long, or not UTF-8', () => {
    for (const instructions of [
      '   ',
      'x'.repeat(MAX_SKILL_INSTRUCTION_CHARS + 1),
      Buffer.from([0xff, 0xfe, 0x41]),
    ]) {
      const { bytes, facts } = published({ instructions });
      expect(readDeclarativeInstructions(bytes, facts)).toBeNull();
    }
  });

  it('accepts instructions at the limit', () => {
    const { bytes, facts } = published({ instructions: 'x'.repeat(MAX_SKILL_INSTRUCTION_CHARS) });
    expect(readDeclarativeInstructions(bytes, facts)).toHaveLength(MAX_SKILL_INSTRUCTION_CHARS);
  });
});
