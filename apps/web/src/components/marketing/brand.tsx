// The website's wordmark and its arrow, kept apart from the frame so the error page (which runs in the browser)
// can use them too.
import Link from 'next/link';
import { BrandMark } from '@/components/brand-identity';

export function Brand() {
  return (
    <Link className="mk-brand" href="/">
      <BrandMark />
      <span>ensemus</span>
    </Link>
  );
}

export function Arrow() {
  return (
    <span className="mk-arrow" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
        <path
          d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
