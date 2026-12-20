import { createMinimalContextCompiler } from '@ensemus/agent-runtime/context';
import { createAssistantChecks } from '@ensemus/agent-runtime/assistant-checks';
import { createToolGateway } from '@ensemus/agent-runtime/tools';
import {
  createEvaluationContext,
  createEvaluationEgressLog,
  createEvaluationLedger,
  createEvaluationHaltCheck,
  evaluationTurnStore,
  type ClaimedEvaluation,
} from '@ensemus/application/ai-agent-evaluation-store';
import { evaluationSigner } from '@ensemus/application/ai-evaluation-attestation';
import {
  createContextSource,
  createPinnedSkillReader,
} from '@ensemus/application/ai-context-source';
import { readDeclarativeInstructions } from '@ensemus/skills/instructions';
import {
  checkRunInputDispatch,
  createRunTranscriptPurge,
} from '@ensemus/application/ai-input-ledger';
import { createEgressLog, loadTenantPolicyBundle } from '@ensemus/application/ai-egress-log';
import {
  admitMainModelDispatchInTx,
  receiveMainInputSnapshotInTx,
} from '@ensemus/application/ai-model-admission';
import { externalActionPort } from '@ensemus/application/ai-external-action-port';
import { createHaltCheck } from '@ensemus/application/ai-halt';
import { loadProfileForProbe } from '@ensemus/application/ai-model-probe-store';
import { createProfileStore } from '@ensemus/application/ai-model-profiles';
import { createTurnStore, purgeEndedRunTranscript } from '@ensemus/application/ai-runs';
import { createApprovalBinder } from '@ensemus/application/ai-tool-approvals';
import { createToolStepStore } from '@ensemus/application/ai-tool-steps';
import { createUsageLedger } from '@ensemus/application/ai-usage';
import { createKnowledgeCallStore } from '@ensemus/application/ai-knowledge-call-store';
import { bindKnowledgeModelReceipts } from '@ensemus/application/ai-knowledge-result-consumer';
import { purgeModelJobsForSource } from '@ensemus/application/ai-knowledge-job-content';
import type {
  KnowledgeModelPrincipal,
  KnowledgeCloudSpend,
} from '@ensemus/application/ai-knowledge-ports';
import type { CompileDeps } from '@ensemus/application/knowledge/compiler';
import { createDelegatedWorkPurge } from '@ensemus/application/knowledge/delegated-work-purge';
import { createDelegatedRecordPurge } from '@ensemus/application/knowledge/delegated-record-purge';
import { createEntitlements } from '@ensemus/commercial';
import {
  loadEvaluationSigningSettings,
  loadModelEgressSettings,
  loadResidencyPolicy,
  loadSaasConfig,
  loadScriptedModelEndpoints,
} from '@ensemus/config';
import { loadModelRoutes } from '@ensemus/config/model-routes';
import { createResidencyGate } from '@ensemus/application';
import { withTenantTx, type AgentContext, type AppDatabase } from '@ensemus/database';
import { createServiceContext } from '@ensemus/database/service';
import { usdToMicros } from '@ensemus/domain/ai';
import {
  createCredentialLender,
  createEndpointGuard,
  createInferenceGateway,
  createModelAdapter,
  createModelRouter,
  createProfileProber,
  createEmbeddingAdapter,
  createKnowledgeModelGateway,
} from '@ensemus/intelligence';
import type { SecretBroker } from '@ensemus/secrets/broker';
import type { S3ObjectStore } from '@ensemus/storage';
import type { Logger } from '@ensemus/telemetry';
import { createAgentActivities } from '@ensemus/workflows/agent-activities';
import { createModelProbeActivities } from '@ensemus/workflows/model-probe-activities';
import {
  createAgentEvaluationActivities,
  evaluationStoreOver,
} from '@ensemus/workflows/agent-evaluation-activities';
import { createKnowledgeTranscriptActivities } from '@ensemus/workflows/knowledge-purge-activities';
import { createGovernedMeetingActivities } from '@ensemus/workflows/meeting-derivation-activities';
import { createGovernedMeetingModel } from './meeting-model';
import { createKnowledgeModelJobActivities } from '@ensemus/workflows/knowledge-model-job-activities';
import { loadAgentCanaries, loadAgentContextLimits } from './agent-settings';
import { createHaltWatcher, HALT_POLL_MS, switchReaderFor } from './kill-switch';
import { createKnowledgeContextCompiler } from './knowledge-context';
import {
  createAgentContextAuthorizer,
  type AuthorizeAgentContext,
} from './agent-context-authorizer';

/** All product ports are bound here; test adapters are never imported by the worker entry point. */
export function createAgentServices(deps: {
  database: AppDatabase;
  secrets: SecretBroker;
  objects: S3ObjectStore;
  log: Logger;
  env?: NodeJS.ProcessEnv;
  knowledgeCloudSpend?: KnowledgeCloudSpend;
  authorizeKnowledgeAgentContext?: AuthorizeAgentContext;
}) {
  const { database, objects, log } = deps;
  const env = deps.env ?? process.env;
  const settings = loadModelEgressSettings(env);
  const residency = createResidencyGate({ database, policy: loadResidencyPolicy(env) });
  const saas = loadSaasConfig(env);
  const entitlements = createEntitlements(database, {
    billingEnabled: saas.billingEnabled,
    prepaidHoldMicrocredits: saas.prepaidHoldMicrocredits,
  });
  const canaries = loadAgentCanaries(env);
  const halt = createHaltCheck();
  const ledger = createUsageLedger(database);
  const egress = createEgressLog(database);
  const bundle = (context: AgentContext) => loadTenantPolicyBundle(database, context);
  const profiles = createProfileStore(database);
  const adapter = createModelAdapter();
  const guard = createEndpointGuard({ routes: loadModelRoutes(env) });
  const credentials = createCredentialLender({
    secrets: deps.secrets,
    reviewInterlock: settings.credentialsReviewed,
  });
  const router = createModelRouter({ profiles, egress, bundle });
  const gateway = createInferenceGateway({
    residency,
    entitlements,
    ledger,
    withTx: (context, use) => withTenantTx(database, context, use),
    router,
    admitInTx: admitMainModelDispatchInTx,
    receiveInputSnapshotInTx: receiveMainInputSnapshotInTx,
    egress,
    guard,
    credentials,
    adapter,
    turns: createTurnStore(database),
    halt,
    privateEndpoints: settings.privateEndpoints,
    canaries: async () => canaries,
    bundle,
  });
  const knowledgeCalls = createKnowledgeCallStore(database, {
    halt,
    ...(deps.knowledgeCloudSpend ? { cloudSpend: deps.knowledgeCloudSpend } : {}),
  });
  const knowledgeGateway = createKnowledgeModelGateway({
    residency,
    store: knowledgeCalls,
    entitlements,
    credentials,
    guard,
    adapter,
    embeddings: createEmbeddingAdapter(),
    privateEndpoints: settings.privateEndpoints,
    canaries: async () => canaries,
    bundle: (principal) => loadTenantPolicyBundle(database, principal.context),
  });
  const forKnowledgePrincipal = (principal: KnowledgeModelPrincipal): CompileDeps =>
    bindKnowledgeModelReceipts(principal, knowledgeGateway(principal));
  const transcriptActivities = createKnowledgeTranscriptActivities({
    database,
    transcripts: createRunTranscriptPurge(),
    delegatedWorks: createDelegatedWorkPurge({ database, accounting: knowledgeCalls }),
    delegatedRecords: createDelegatedRecordPurge({
      database,
      accounting: knowledgeCalls,
      transcripts: createRunTranscriptPurge(),
    }),
  });
  const source = createContextSource({
    database,
    readObject: (key, maxBytes) => objects.get(key, maxBytes),
    // A skill's text is used only once its bytes match what was signed and published (ADR-042).
    readSkillInstructions: readDeclarativeInstructions,
  });
  // The same reader, so a check is told exactly what a run would be.
  const loadSkills = createPinnedSkillReader({
    database,
    readObject: (key, maxBytes) => objects.get(key, maxBytes),
    readSkillInstructions: readDeclarativeInstructions,
  });
  const contextLimits = loadAgentContextLimits(env);
  const context = createKnowledgeContextCompiler({
    database,
    base: createMinimalContextCompiler({ source, limits: contextLimits }),
    limits: contextLimits,
    forPrincipal: forKnowledgePrincipal,
    authorizeAgentContext: createAgentContextAuthorizer({
      database,
      router,
      ...(deps.authorizeKnowledgeAgentContext ? { also: deps.authorizeKnowledgeAgentContext } : {}),
    }),
  });
  const tools = createToolGateway({
    source,
    externalActions: externalActionPort,
    approvals: createApprovalBinder({ externalActions: externalActionPort, halt }),
    halt,
    store: createToolStepStore({ database, objects }),
  });
  const watcher = createHaltWatcher({ pollMs: HALT_POLL_MS, read: switchReaderFor(database), log });
  const probe = createProfileProber({
    allowsResidency: async (organizationId, targetRegion) =>
      (
        await residency.check(createServiceContext(organizationId), {
          surface: 'inference',
          classification: 'public',
          targetRegion,
        })
      ).allowed,
    load: (input) => loadProfileForProbe(database, input),
    adapter,
    guard,
    credentials,
    privateEndpoints: settings.privateEndpoints,
    onFailed: (reasonCode) => log.warn('model_probe.failed', { reasonCode }),
  });
  const signing = loadEvaluationSigningSettings(env);
  const isScripted = loadScriptedModelEndpoints(env);
  // An assistant's checks go through the same gateway as a run. Only what is kept by run is different: a check
  // has none, so its spending is held to its own limit and its data decisions are recorded without one.
  const evaluate = async (
    organizationId: string,
    claim: ClaimedEvaluation,
    signal: AbortSignal,
  ) => {
    const service = createServiceContext(organizationId);
    const context = await createEvaluationContext(database, organizationId, claim);
    const evaluationEgress = createEvaluationEgressLog(database, service);
    const evaluationRouter = createModelRouter({ profiles, egress: evaluationEgress, bundle });
    return createAssistantChecks({
      router: evaluationRouter,
      getProfile: (profileId) => profiles.getProfile(context, profileId),
      isScripted,
      loadSkills,
      runMaxInputChars: contextLimits.maxInputChars,
      gateway: createInferenceGateway({
        residency,
        entitlements,
        ledger: createEvaluationLedger(database, service, {
          maxCostMicros: usdToMicros(claim.spec.execution.max_cost_usd),
        }),
        withTx: (_context, use) => withTenantTx(database, service, use),
        router: evaluationRouter,
        egress: evaluationEgress,
        guard,
        credentials,
        adapter,
        turns: evaluationTurnStore,
        halt: createEvaluationHaltCheck(service),
        privateEndpoints: settings.privateEndpoints,
        canaries: async () => canaries,
        bundle,
      }),
    }).run({
      context,
      evaluationId: claim.evaluationId,
      agentDraftId: claim.agentDraftId,
      spec: claim.spec,
      policyVersion: claim.policyVersion,
      signal,
    });
  };
  return {
    watcher,
    /** Root's actual main compiler/purpose policy binds this with the current real step and signal. */
    knowledge: { forPrincipal: forKnowledgePrincipal, calls: knowledgeCalls },
    activities: {
      ...createAgentActivities({
        database,
        gateway: {
          turn: async (context, step, compiled, signal) => {
            await checkRunInputDispatch(database, context);
            return gateway.turn(context, step, compiled, signal);
          },
        },
        tools,
        context,
        usage: ledger,
        modelAccounting: {
          reconcileRun: (organizationId, runId) =>
            knowledgeCalls.reconcileRun(createServiceContext(organizationId), runId),
        },
        transcripts: {
          purgeEnded: (organizationId, runId) =>
            purgeEndedRunTranscript(database, createServiceContext(organizationId), {
              agentRunId: runId,
            }),
        },
        halt,
        haltWatcher: watcher,
      }),
      ...createGovernedMeetingActivities(
        database,
        createGovernedMeetingModel({
          database,
          entitlements,
          residency,
          adapter,
          credentials,
          guard,
          canaries,
          privateEndpoints: settings.privateEndpoints,
        }),
      ),
      ...createModelProbeActivities({ database, probe }),
      ...createAgentEvaluationActivities({
        store: evaluationStoreOver(database),
        signer: signing ? evaluationSigner(signing) : null,
        evaluate,
        watchHalt: (organizationId, evaluationId, use) =>
          watcher.watch({ organizationId, agentVersionId: evaluationId }, use),
      }),
      ...createKnowledgeModelJobActivities({
        database,
        calls: knowledgeCalls,
        forPrincipal: forKnowledgePrincipal,
      }),
      ...transcriptActivities,
      purgeRunTranscripts: async (
        input: Parameters<typeof transcriptActivities.purgeRunTranscripts>[0],
      ) => {
        const jobs = await purgeModelJobsForSource(
          database,
          createServiceContext(input.organizationId),
          knowledgeCalls,
          input,
        );
        const runs = await transcriptActivities.purgeRunTranscripts(input);
        return { removed: runs.removed + jobs.removed };
      },
    },
  };
}
