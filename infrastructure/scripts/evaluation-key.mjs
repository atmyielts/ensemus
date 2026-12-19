// The key pair the agent worker signs an assistant's checks with (AGENT-16). The private half is mounted into
// agent-worker alone. The public half goes to web, which can check a report with it and never make one.
import { generateKeyPairSync } from 'node:crypto';

/** The key id compose.yaml gives agent-worker, and the one web reads from the public file. */
export const WORKER_EVALUATION_KEY_ID = 'ensemus-worker';

/** What fixes an installation made before this pair existed. Named wherever its absence is noticed. */
export const ADD_EVALUATION_KEY_COMMAND =
  'node infrastructure/scripts/generate-install-secrets.mjs --add-evaluation-key';

export function evaluationKeyFiles() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  return {
    'evaluation_signing_key.pem': privateKey.export({ type: 'pkcs8', format: 'pem' }),
    evaluation_public_key: `${WORKER_EVALUATION_KEY_ID}:${publicKey.export({ format: 'jwk' }).x}\n`,
  };
}
