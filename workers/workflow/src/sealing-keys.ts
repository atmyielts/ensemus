// The private keys a worker opens sealed values with (ADR-073 D2). The current key seals and opens. A previous
// one, which an operator gives only while keys are being changed, opens and never seals.
import { readSecret } from '@ensemus/config';
import { FileKeyProvider } from '@ensemus/secrets/broker';

const PREVIOUS = 'SECRET_SEALING_PREVIOUS_PRIVATE_KEY';

/** Compose passes an unset one as empty. One that is named and cannot be read stops the worker at start. */
export const hasPreviousSealingKey = (env: NodeJS.ProcessEnv = process.env): boolean =>
  Boolean(env[PREVIOUS] || env[`${PREVIOUS}_FILE`]);

export function loadSealingKeys(env: NodeJS.ProcessEnv = process.env): FileKeyProvider {
  const current = readSecret('SECRET_SEALING_PRIVATE_KEY', env);
  return new FileKeyProvider(
    hasPreviousSealingKey(env) ? [current, readSecret(PREVIOUS, env)] : [current],
  );
}
