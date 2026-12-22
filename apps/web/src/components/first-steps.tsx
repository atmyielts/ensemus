import Link from 'next/link';
import { NavigationIcon } from '@/components/navigation-icon';
import { Button } from '@/components/ui/button';
import type { firstSteps } from '@/lib/workspace-map';

/** What people most often come to do, as buttons (ADR-081). */
export function FirstSteps({ steps }: { steps: ReturnType<typeof firstSteps> }) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0 min-[480px]:grid-cols-2 min-[1024px]:grid-cols-3">
      {steps.map((step) => (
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
  );
}
