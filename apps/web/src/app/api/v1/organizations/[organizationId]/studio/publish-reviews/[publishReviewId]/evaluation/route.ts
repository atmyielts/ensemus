import { AppError } from '@ensemus/application';
import { getAgentEvaluation, requestAgentEvaluation } from '@ensemus/application/publish-reviews';
import { apiRoute } from '@/server/api';
import { agentEvaluationDto, publishReviewParams, studioOnce } from '@/server/studio-api';
export const dynamic = 'force-dynamic';
export const GET = apiRoute(publishReviewParams, async ({ database, context, params }) => {
  const view = await getAgentEvaluation(database, context, params.publishReviewId);
  if (!view) throw new AppError('NOT_FOUND');
  return Response.json(agentEvaluationDto(view));
});
/** Records a request. The agent worker runs the checks, and only that process can write what came of them. */
export const POST = apiRoute(
  publishReviewParams,
  async ({ database, context, params, request }) => {
    const input = { reviewId: params.publishReviewId };
    await studioOnce(
      database,
      context,
      request.headers.get('idempotency-key') ?? '',
      'agent-evaluation.request',
      input,
      (db) => requestAgentEvaluation(db, context, input),
      202,
    );
    const view = await getAgentEvaluation(database, context, params.publishReviewId);
    if (!view) throw new AppError('INVALID_STATE');
    return Response.json(agentEvaluationDto(view), { status: 202 });
  },
);
