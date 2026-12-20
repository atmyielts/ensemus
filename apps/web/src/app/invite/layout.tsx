import type { ReactNode } from 'react';
import { AuthFrame } from '@/components/marketing/auth-frame';

// Presentation only: the page inside keeps its own form, action and checks.
export default function Layout({ children }: { children: ReactNode }) {
  return <AuthFrame>{children}</AuthFrame>;
}
