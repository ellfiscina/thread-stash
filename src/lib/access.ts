import { createHash, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

// Anyone can open the site, so everything in the database needs a passcode, to
// see it as well as to change it. It is set in the STASH_PASSCODE environment
// variable; without it the database stays locked for everyone.
const COOKIE = 'stash_key';

const digest = (text: string) =>
  createHash('sha256').update(`thread-stash:${text}`).digest('hex');

// Compares bytes, because a cookie can hold any characters.
const same = (a: string, b: string) => {
  const [first, second] = [Buffer.from(a), Buffer.from(b)];
  return first.length === second.length && timingSafeEqual(first, second);
};

export const hasPasscode = () => Boolean(process.env.STASH_PASSCODE);

export async function isUnlocked() {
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
    // Not 'strict', which would show a locked page after following a link from
    // another site. Changes stay safe: they are never made by opening a link.
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
  });
  return true;
}
