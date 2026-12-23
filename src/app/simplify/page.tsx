import { canEdit, hasPasscode } from '@/lib/access';
import { fetchThreads } from '@/lib/data';
import { ownedMouline } from '@/lib/utils';

import Simplifier from './simplifier';

export const dynamic = 'force-dynamic';

const Simplify = async () => (
  <Simplifier
    owned={ownedMouline(await fetchThreads())}
    editable={await canEdit()}
    unlockable={hasPasscode()}
  />
);

export default Simplify;
