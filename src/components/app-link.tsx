'use client';

import Link from 'next/link';

import { useBase } from '@/lib/use-base';

interface AppLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
}

// A link to a main page, for screens that are also used in the demo.
const AppLink = ({ href, ...props }: AppLinkProps) => (
  <Link href={`${useBase()}${href}`} {...props} />
);

export default AppLink;
