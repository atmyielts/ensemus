import { handleInboxIntake } from '@/server/inbox-intake';

export const dynamic = 'force-dynamic';

// A shared inbox's forwarding address (ADR-054 D2). Outside /api/v1 and with no session: it keeps the
// message as text, and the platform worker files it later as the inbox's person.
export async function POST(request: Request, route: { params: Promise<{ token: string }> }) {
  const { token } = await route.params;
  return handleInboxIntake(request, token);
}
