// Counts passcode tries for each address. The count lives in this server's
// memory: a restart clears it, and when the host runs several copies of the
// site, each has its own. It slows guessing down a lot, but a long passcode is
// still what keeps the stash safe.
const MOST = 10;
const WAIT = 15 * 60 * 1000;

const tries = new Map<string, { count: number; until: number }>();

// Counts this try, and says whether the address may make it. Call it before
// anything slow, so that tries made at the same moment all count.
export const mayTry = (address: string, now = Date.now()) => {
  for (const [key, { until }] of tries) if (until <= now) tries.delete(key);
  const { count, until } = tries.get(address) ?? {
    count: 0,
    until: now + WAIT,
  };
  if (count >= MOST) return false;
  tries.set(address, { count: count + 1, until });
  return true;
};

// The right passcode starts the count again.
export const forgetTries = (address: string) => tries.delete(address);
