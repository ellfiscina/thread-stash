import { redirect } from 'next/navigation';

import { isUnlocked } from '@/lib/access';

export const dynamic = 'force-dynamic';

// Visitors start on a page they can use, not on a locked one.
export default async function Home() {
  redirect((await isUnlocked()) ? '/threads' : '/simplify');
}
