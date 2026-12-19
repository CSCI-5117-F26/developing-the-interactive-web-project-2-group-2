import * as db from '#lib/server/mongodb.server.ts';
import {auth} from '#lib/auth.js';
import { error } from '@sveltejs/kit';
import * as webpush from 'web-push';
import { ObjectId } from 'mongodb';
import { VAPID_PUBLIC } from '$app/env/public';
import { VAPID_PRIVATE, VAPID_SUBJECT } from '$app/env/private';

webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC,
    VAPID_PRIVATE
)

export async function DELETE({request}) {
    const session = await auth.api.getSession({ headers: request.headers });
    const userId = session?.user.id;
    if (!userId) {
        error(400, 'User must be creator to delete activity');
    }

    const {id} = await request.json();
    const activity = await db.getActivity(id);
    if (!activity) {
        error(400, 'Activity does not exist');
    }

    const res = await db.deleteActivity(id);
    if (!res) {
        error(400, 'Failed to delete');
    }

    const participantsId: ObjectId[] = [];
    const participants = activity.participants
    for (const participant of participants) {
        participantsId.push(new ObjectId(participant.id.$oid));
    }

    const creatorName = await db.getProfile(userId);
    const message = `${creatorName?.name} deleted activity ${activity.title}`;

    const subscriptionList = await db.getManySubscriptions(participantsId);
    if (subscriptionList.length > 0) {
        for (const subscription of subscriptionList) {
            try {
                await webpush.sendNotification(subscription.subscription, message);
            } catch (err: any) {
                console.error('push failed', err.statusCode, err.body ?? err.message);
                if (err.statusCode === 410 || err.statusCode === 404) {
                    await db.deleteSubscription(subscription._id.$oid);
                }
            }
        }
    }

    return new Response('ok');
}

export async function POST({request}) {
    const session = await auth.api.getSession({ headers: request.headers });
    const userId = session?.user.id;
    if (!userId) {
        error(400, 'Must be signed in');
    }

    const data = await request.json();
    const {list, activityId} = data;

    const activity = await db.getActivity(activityId);
    if (!activity) {
        error(404, 'Could not find activity');
    }

    if (userId != activity.creator.$oid) {
        error(400, 'User must be creator to add participants');
    }

    let participants2 = [];
    let participantsIds: ObjectId[] = [];
    let creatorName = '';
    for (const participant of list) {
        if (participant.id.$oid == activity.creator.$oid) {
            creatorName = participant.name;
        }

        participantsIds.push(new ObjectId(participant.id.$oid));

        participants2.push({
            id: new ObjectId(participant.id.$oid),
            name: participant.name
        });
    }
    const res = await db.addParticipants(activityId, participants2);

    // TODO: Send push notifications to participants stating they have been added to activity
    if (res.modifiedCount > 0) {
        const message = `${creatorName} updated the list participants`;

        const subscriptionList = await db.getManySubscriptions(participantsIds);
        if (subscriptionList.length > 0) {
            for (const subscription of subscriptionList) {
                try {
                    await webpush.sendNotification(subscription.subscription, message);
                } catch (err: any) {
                    console.error('push failed', err.statusCode, err.body ?? err.message);
                    if (err.statusCode === 410 || err.statusCode === 404) {
                        await db.deleteSubscription(subscription._id.$oid);
                    }
                }
            }
        }
    }

    return new Response('ok');
}
