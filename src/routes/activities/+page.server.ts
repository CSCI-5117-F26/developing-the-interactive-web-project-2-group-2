import * as db from '#lib/server/mongodb.server.ts';
import { redirect } from '@sveltejs/kit';

export async function load({request, url, locals}) {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    const filter = url.searchParams.get('filter');
    const query = url.searchParams.get('query');
    const schedule = url.searchParams.get('schedule');

    let activities = await db.getActivities();

    if (filter == 'upcoming') {
        activities = await db.getUpcomingActivities();
    } else if (filter == 'new') {
        activities = await db.getNewActivities(0, uid);
    } 
    else if (filter === 'unscheduled') {
        activities = activities.filter(
            (activity) => activity.scheduled !== true
        );
    }
    else if (filter === 'scheduled') {
        activities = activities.filter(
            (activity) => activity.scheduled === true
        );
    }
    if (query?.trim()) {
        activities = await db.getActivities(query);
        if (filter === 'unscheduled') {
            activities = activities.filter(
                (activity) => activity.scheduled !== true
            );
        }
        else if (filter === 'scheduled') {
            activities = activities.filter(
                (activity) => activity.scheduled === true
            );
        }
    }
    if (schedule === 'all' || schedule === 'scheduled' || schedule === 'unscheduled') {
        activities = activities.filter((activity) => {
            const isCreator = activity.creator.$oid === uid;
            const isParticipant = activity.participants?.some((participant) => participant.id.$oid === uid);

            const isMyActivity = isCreator || isParticipant;

            if (!isMyActivity) return false;
            if (schedule === 'scheduled') {
                return activity.scheduled === true;
            }
            if (schedule === 'unscheduled') {
                return activity.scheduled !== true;
            }
            return true;
        });
    }
    const activitiesProfiles = [];
    for (const activity of activities) {
        const creatorProfile = await db.getProfile(activity.creator.$oid);
        activitiesProfiles.push({ ...activity, creatorProfile });
    }

    return {activities: activitiesProfiles, filter, schedule, query}
}
