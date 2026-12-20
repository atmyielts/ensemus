// When a person may approve what their own assistant wrote (ADR-079 D4). The rule itself is pure and lives in
// the domain; this reads the rows it is decided from, in the caller's transaction, each time it is asked.
// Every other approval keeps the rule it always had: nobody approves their own request.
import {
  agentRuns,
  agentVersions,
  assistantSettings,
  toolProposals,
  workUnits,
  type Tx,
} from '@ensemus/database';
import { strongestClassification, type AiClassification } from '@ensemus/domain/ai';
import { mayApproveOwn } from '@ensemus/domain/personal-assistant';
import { and, eq } from 'drizzle-orm';

export type SelfApprovalFacts = {
  selfApproveEmail: boolean;
  personalDefinitionId: string | null;
  runDefinitionId: string | null;
  topLevel: boolean;
};

export const NO_SELF_APPROVAL: SelfApprovalFacts = {
  selfApproveEmail: false,
  personalDefinitionId: null,
  runDefinitionId: null,
  topLevel: false,
};

/** The company's choice and whose assistant this run is. Nothing found means no. */
export async function readSelfApprovalFacts(tx: Tx, runId: string): Promise<SelfApprovalFacts> {
  const [settings] = await tx
    .select({
      definitionId: assistantSettings.definitionId,
      selfApproveEmail: assistantSettings.selfApproveEmail,
    })
    .from(assistantSettings);
  if (!settings?.selfApproveEmail || !settings.definitionId) return NO_SELF_APPROVAL;
  const [run] = await tx
    .select({ definitionId: agentVersions.definitionId, parentRunId: agentRuns.parentRunId })
    .from(agentRuns)
    .innerJoin(agentVersions, eq(agentVersions.id, agentRuns.agentVersionId))
    .where(eq(agentRuns.id, runId));
  if (!run) return NO_SELF_APPROVAL;
  return {
    selfApproveEmail: true,
    personalDefinitionId: settings.definitionId,
    runDefinitionId: run.definitionId,
    topLevel: run.parentRunId === null,
  };
}

/** Whether this approval is the approver's own assistant's everyday email, as everything stands now. */
export async function isOwnAssistantApproval(
  tx: Tx,
  approval: { id: string; toolName: string; approverMembershipId: string },
): Promise<boolean> {
  const [row] = await tx
    .select({
      runId: agentRuns.id,
      initiator: agentRuns.initiatorMembershipId,
      runClass: agentRuns.effectiveClassification,
      workClass: workUnits.classification,
    })
    .from(toolProposals)
    .innerJoin(agentRuns, eq(agentRuns.id, toolProposals.runId))
    .innerJoin(workUnits, eq(workUnits.id, agentRuns.workUnitId))
    .where(
      and(eq(toolProposals.approvalId, approval.id), eq(toolProposals.toolId, approval.toolName)),
    );
  if (!row) return false;
  return mayApproveOwn({
    ...(await readSelfApprovalFacts(tx, row.runId)),
    initiatorMembershipId: row.initiator,
    approverMembershipId: approval.approverMembershipId,
    toolName: approval.toolName,
    dataClass: strongestClassification(
      row.runClass as AiClassification,
      row.workClass as AiClassification,
    ),
  });
}
