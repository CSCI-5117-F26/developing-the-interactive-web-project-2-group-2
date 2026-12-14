import * as db from '#lib/server/mongodb.server.ts';
import {auth} from '#lib/auth.ts';
import { error } from '@sveltejs/kit';
import * as webpush from 'web-push';
import { VAPID_PUBLIC } from '$app/env/public';
import { VAPID_PRIVATE, VAPID_SUBJECT } from '$app/env/private';

webpush.setVapidDetails(
    VAPID_SUBJECT,
	VAPID_PUBLIC,
	VAPID_PRIVATE
)

export async function POST({request}) {
    const session = await auth.api.getSession({headers: request.headers});
    const userId = session?.user.id;
    if (!userId) {
        error(400, 'User must be logged in');
    }

    const {activityId, notify} = await request.json();
    const activity = await db.getActivity(activityId);

    if (!activity) {
        error(400, 'Failed to find activity');
    } else if (notify == userId) {
        error(400, 'Creator cannot request to join activity');
    }

    const profile = await db.getProfile(userId);
    if (!profile) {
        error(400, 'User does not have a profile');
    }

    const message = `${profile.name} requested to join activity ${activity.title}`;
    const payload = JSON.stringify({
        title: "New Notification",
        body: message
    })

    const subscriptionList = await db.getSubscriptions(notify);
    for (const subscription of subscriptionList) {
        try {
            await webpush.sendNotification(subscription.subscription, payload);
        } catch (err: any) {
            console.error('push failed', err.statusCode, err.body ?? err.message);
            if (err.statusCode === 410 || err.statusCode === 404) {
                await db.deleteSubscription(subscription._id.$oid);
            }
        }
    }

    return new Response('ok');
}
