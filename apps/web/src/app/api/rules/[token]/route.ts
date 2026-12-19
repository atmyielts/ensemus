import { handleRuleHook } from '@/server/rule-hook-ingress';

export const dynamic = 'force-dynamic';

// A rule's own web address (ADR-053 D3). Outside /api/v1 and with no session: it records that it was called,
// believes the body only as text, and the platform worker acts on it later as the rule's person.
export async function POST(request: Request, route: { params: Promise<{ token: string }> }) {
  const { token } = await route.params;
  return handleRuleHook(request, token);
}
