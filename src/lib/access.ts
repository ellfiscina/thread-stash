import { createHash, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

// Anyone can open the site, so changes need a passcode. It is set in the
// STASH_PASSCODE environment variable; without it nothing can be changed.
const COOKIE = 'stash_key';

const digest = (text: string) =>
  createHash('sha256').update(`thread-stash:${text}`).digest('hex');

const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const hasPasscode = () => Boolean(process.env.STASH_PASSCODE);

export async function canEdit() {
  const passcode = process.env.STASH_PASSCODE;
  if (!passcode) return false;
  const key = (await cookies()).get(COOKIE)?.value;
  return Boolean(key) && same(key!, digest(passcode));
}

export async function unlock(attempt: string) {
  const passcode = process.env.STASH_PASSCODE;
  if (!passcode || !same(digest(attempt), digest(passcode))) return false;
  (await cookies()).set(COOKIE, digest(passcode), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
  });
  return true;
}
