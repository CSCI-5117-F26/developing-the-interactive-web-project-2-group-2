import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';
    
export const load: PageServerLoad = async ({locals}) => {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    // getters for upcomingActivities and pastActivities take in lists for shared queries
    const upcomingActivities = await db.getUpcomingActivities(4, [uid]);
    const newActivities = await db.getNewActivities(4, uid);
    const pastActivities = await db.getPastActivities(0, [uid]);
    const friends = await db.getFriends(8, uid);

    return {upcomingActivities, newActivities, pastActivities, friends};
}
