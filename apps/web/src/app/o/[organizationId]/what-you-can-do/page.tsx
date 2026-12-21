import Link from 'next/link';
import { NavigationIcon } from '@/components/navigation-icon';
import { Button } from '@/components/ui/button';
import { PageHead } from '@/components/ui';
import { firstSteps, workspaceMap } from '@/lib/workspace-map';
import { getText, titled } from '@/server/language';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('What you can do');

/** The whole of Ensemus on one page (ADR-081): first what people come to do, then every page in its area. */
export default async function WhatYouCanDoPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context } = await requireTenant(organizationId);
  const input = { base: `/o/${organizationId}`, role: context.role, hidden: hiddenAreas() };
  return (
    <>
      <PageHead title={t('What you can do')} />
      <div className="stack">
        <section aria-labelledby="start-heading">
          <h2 id="start-heading">{t('Start here')}</h2>
          <ul className="m-0 grid list-none gap-2 p-0 min-[480px]:grid-cols-2 min-[1024px]:grid-cols-3">
            {firstSteps(t, input).map((step) => (
              <li key={step.href}>
                <Button
                  asChild
                  variant="outline"
                  className="h-auto min-h-12 w-full justify-start gap-3 px-3 py-2 text-left whitespace-normal"
                >
                  <Link href={step.href}>
                    <NavigationIcon name={step.icon} />
                    <span className="min-w-0 wrap-anywhere">{step.label}</span>
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
        {workspaceMap(t, input).map((group, at) => (
          <section key={group.label} aria-labelledby={`group-${at}`}>
            <h2 id={`group-${at}`}>{group.label}</h2>
            {group.areas
              // This page needs no way to itself.
              .filter(({ href }) => href !== `${input.base}/what-you-can-do`)
              .map((area) => (
                <section
                  key={area.href}
                  aria-label={area.label}
                  className="grid gap-x-8 gap-y-2 border-t border-border py-4 min-[900px]:grid-cols-[13rem_minmax(0,1fr)]"
                >
                  <h3 className="m-0 text-base">
                    <Link
                      href={area.href}
                      className="inline-flex items-start gap-2 py-1 text-foreground no-underline hover:underline"
                    >
                      <span className="mt-0.5 shrink-0 text-muted-foreground">
                        <NavigationIcon name={area.icon} />
                      </span>
                      <span className="min-w-0 wrap-anywhere">{area.label}</span>
                    </Link>
                  </h3>
                  <div className="grid min-w-0 gap-3">
                    <p className="m-0 py-1">{area.description}</p>
                    {area.pages.length > 0 && (
                      <ul className="m-0 grid list-none gap-x-6 gap-y-3 p-0 min-[600px]:grid-cols-2">
                        {area.pages.map((page) => (
                          <li key={page.href} className="min-w-0">
                            <Link href={page.href} className="inline-block py-1 wrap-anywhere">
                              {page.label}
                            </Link>
                            <small className="block text-muted-foreground">
                              {page.description}
                            </small>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ))}
          </section>
        ))}
      </div>
    </>
  );
}
