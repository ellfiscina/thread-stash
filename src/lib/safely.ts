import { unstable_rethrow } from 'next/navigation';

import { ActionResult } from './types';

// Calling a server action fails without an answer when the connection is gone
// or a new version of the site replaced the open one. This turns that into a
// message, because an error here would take the whole page down.
export const safely =
  <Args extends unknown[]>(action: (...args: Args) => Promise<ActionResult>) =>
  async (...args: Args): Promise<ActionResult> => {
    try {
      return await action(...args);
    } catch (error) {
      // A redirect also arrives as an error, and belongs to Next.js.
      unstable_rethrow(error);
      console.error(error);
      return {
        ok: false,
        message:
          'That didn’t go through. Check your connection and try again. If it keeps happening, reload the page.',
      };
    }
  };
