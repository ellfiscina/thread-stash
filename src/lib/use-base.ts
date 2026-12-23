'use client';

import { usePathname } from 'next/navigation';

// Put this in front of a link to one of the main pages. The demo has its own
// copy of each under /demo, and its links must not lead out to the real ones.
export const useBase = () =>
  /^\/demo(\/|$)/.test(usePathname()) ? '/demo' : '';
