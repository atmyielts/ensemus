import type { ReactNode } from 'react';
import { MarketingFrame } from '@/components/marketing/shell';
import { signUpHref } from '@/server/marketing';

// The public website. Open to everyone, signed in or not; it reads no session and no organization's data.
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <MarketingFrame signUpHref={signUpHref()}>{children}</MarketingFrame>;
}
