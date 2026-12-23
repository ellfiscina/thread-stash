import { redirect } from 'next/navigation';

import { isUnlocked } from '@/lib/access';

export const dynamic = 'force-dynamic';

// Visitors get the demo.
export default async function Home() {
  redirect((await isUnlocked()) ? '/threads' : '/demo/threads');
}
