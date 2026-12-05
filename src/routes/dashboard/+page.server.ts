import type { PageLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';

export const load: PageLoad = async ({locals}) => {
    if (!locals.user) redirect(303, '/signin');

    const upcomingActivities = await db.getUpcomingActivities(4);
    const newActivities = await db.getNewActivities(4);
    const friends = await db.getFriends(8, locals.user._id);

    return {upcomingActivities, newActivities, friends};
}
