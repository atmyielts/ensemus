import { AppError, idSchema } from '@ensemus/application';
import { buildAuditPack } from '@ensemus/application/audit-pack';
import { errorCode } from '@ensemus/telemetry';
import { unstable_rethrow } from 'next/navigation';
import { getRuntime } from '@/server/runtime';
import { requireTenant } from '@/server/tenant';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'private, no-store, no-transform' };

// The audit export pack (ADR-067): one JSON file holding the manifest and the CSV it describes, so the
// checksum always matches what was downloaded with it. Owners and admins only; anything else is a 404.
export async function GET(
  request: Request,
  route: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await route.params;
  if (!idSchema.safeParse(organizationId).success)
    return new Response('Not found', { status: 404, headers: NO_STORE });
  const url = new URL(request.url);
  try {
    const { context, database } = await requireTenant(organizationId);
    const pack = await buildAuditPack(database, context, {
      from: url.searchParams.get('from') ?? '',
      to: url.searchParams.get('to') ?? '',
    });
    const name = `audit-pack-${pack.manifest.from.slice(0, 10)}-${pack.manifest.to.slice(0, 10)}.json`;
    return new Response(JSON.stringify(pack, null, 2), {
      status: 200,
      headers: {
        ...NO_STORE,
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${name}"`,
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    getRuntime().log.info('audit.pack_refused', { errorCode: errorCode(error) });
    const code = error instanceof AppError ? error.code : 'NOT_FOUND';
    if (code === 'FORBIDDEN' || code === 'NOT_FOUND')
      return new Response('Not found', { status: 404, headers: NO_STORE });
    const back = `/o/${organizationId}/automation/audit?error=${encodeURIComponent(code)}`;
    return Response.redirect(new URL(back, request.url), 303);
  }
}
