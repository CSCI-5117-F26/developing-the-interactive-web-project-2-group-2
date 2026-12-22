import * as db from '#lib/server/mongodb.server.ts';
import { redirect } from '@sveltejs/kit';

export async function load({request, url, locals}) {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    const filter = url.searchParams.get('filter');
    const query = url.searchParams.get('query');

    let activities = await db.getActivities();

    if (filter == 'upcoming') {
        activities = await db.getUpcomingActivities(0, uid);
    } else if (filter == 'new') {
        activities = await db.getNewActivities(0, uid);
    } else if (query != null) {
        activities = await db.getActivities(query);
    }
    const activitieProfiles = [];
    for (const activity of activities) {
        const creatorProfile = await db.getProfile(activity.creator.$oid);
        activitieProfiles.push({ ...activity, creatorProfile });
    }

    return {activities: activitieProfiles}
}
