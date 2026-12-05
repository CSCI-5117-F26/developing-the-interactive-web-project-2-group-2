import type { PageLoad } from './$types';
import * as db from '#lib/server/mongodb.server.ts';

export const load: PageLoad = async ({locals}) => {
    const friends = await db.getFriends(0, locals.user._id);
    return {friends: friends}
}
