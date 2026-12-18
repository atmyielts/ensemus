// For worker processes only (lint blocks this from the web tier).
export {
  assertLoginRole,
  createDelegatedContext,
  createServiceContext,
  withStandingInstruction,
  type StandingInstruction,
  type WorkerLoginRole,
} from './tenant';
