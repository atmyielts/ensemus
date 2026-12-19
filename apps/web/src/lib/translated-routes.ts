// The organization pages that speak the chosen language (ADR-075). Every other page is still in English and says so
// with `lang`, so a screen reader reads it as English and a browser offers to translate it. A unit test holds this
// list to the pages that ask for their words.
export const TRANSLATED_ROUTES = [
  '',
  '/account',
  '/approvals',
  '/approvals/[approvalId]',
  '/clients',
  '/clients/[clientId]',
  '/clients/[clientId]/access',
  '/inbox',
  '/knowledge',
  '/knowledge/answers',
  '/knowledge/answers/[answerId]',
  '/knowledge/ask',
  '/knowledge/search',
  '/notifications',
  '/notifications/alerts',
  '/projects/[projectId]',
  '/security',
  '/security/confirm',
  '/security/email',
  '/security/name',
  '/security/password',
  '/security/two-factor',
  '/work',
  '/work/[workUnitId]',
  '/work/[workUnitId]/chat',
  '/work/[workUnitId]/run',
  '/work/bulk',
  '/work/new',
] as const;

/** An ID fills a place in brackets, so /work/repeating is not taken for a piece of work. */
const ROUTES = new RegExp(
  `^/o/[^/]+(?:${TRANSLATED_ROUTES.map((route) => route.replace(/\[\w+\]/g, '[0-9a-fA-F-]{36}')).join('|')})/?$`,
);

export const isTranslatedRoute = (pathname: string) => ROUTES.test(pathname);
