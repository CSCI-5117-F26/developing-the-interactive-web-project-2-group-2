import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';
    
export const load: PageServerLoad = async ({locals}) => {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    // getters for upcomingActivities and pastActivities take in lists for shared queries
    const upcomingActivities = await db.getUpcomingActivities(8, [uid]);
    const newActivities = await db.getNewActivities(8, uid);
    const pastActivities = await db.getPastActivities(0, [uid]);
    const friends = await db.getFriends(0, uid);
    const upcomingProfiles = [];
    for (const activity of upcomingActivities) {
        const creatorProfile = await db.getProfile(activity.creator.$oid);
        upcomingProfiles.push({ ...activity, creatorProfile });
    }
    const newProfiles = [];
    for (const activity of newActivities) {
        const creatorProfile = await db.getProfile(activity.creator.$oid);
        newProfiles.push({ ...activity, creatorProfile });
    }
    const pastProfiles = [];
    for (const activity of pastActivities) {
        const creatorProfile = await db.getProfile(activity.creator.$oid);
        pastProfiles.push({ ...activity, creatorProfile });
    }

    return { upcomingActivities: upcomingProfiles, newActivities: newProfiles, pastActivities: pastProfiles,  friends };
}
