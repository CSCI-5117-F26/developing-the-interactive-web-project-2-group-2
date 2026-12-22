import type { Actions, PageServerLoad } from './$types';
import { error, redirect, fail } from '@sveltejs/kit';
import { put } from '@vercel/blob';
import { resolve } from '$app/paths';
import * as db from '#lib/server/mongodb.server.ts';
import { auth } from '#lib/auth.ts';
import * as webpush from 'web-push';
import { VAPID_PUBLIC } from '$app/env/public';
import { VAPID_PRIVATE, VAPID_SUBJECT } from '$app/env/private';
import { ObjectId } from 'mongodb';

webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC,
    VAPID_PRIVATE
)

export const load: PageServerLoad = async ({request, params}) => {
    const session = await auth.api.getSession({ headers: request.headers });
    const activity = await db.getActivity(params.id);
    const userId = session?.user.id;
    if (!activity) {
        error(404, 'Activity not found');
    }
    const availableFriends = userId ? await db.getFriends(0, userId) : [];

    const participantIds = new Set<string>();
    for (const participant of activity.participants) {
        const id = String(participant.id?.$oid ?? participant.id);
        participantIds.add(id);
    }
    const filteredFriends = availableFriends.filter(
        (friend) => !participantIds.has( String(friend.accountId?.$oid ?? friend.accountId) )
    );

    return { activity, availableFriends: filteredFriends, userId };
}

export const actions = {
    scheduled: async ({request, params}) => {
        const session = await auth.api.getSession({headers: request.headers});
        if (!session?.user.id) {
            error(400, 'User is not allowed to schedule activity');
        }

        const activity = await db.getActivity(String(params.id));
        if (!activity) {error(404, 'Could not find activity');}
        if (activity.creator.$oid !== session.user.id) {
            error(403, 'User is not allowed to edit this activity');
        }
        const creator = await db.getProfile(activity.creator.$oid);
        if (!creator) {error(400, 'Could not find creator');}
        
        const res = await db.scheduleActivity(String(params.id));
        if (res == false) {
            error(400, 'Could not schedule activity');
        }

        let participantsIds: ObjectId[] = [];
        for (const participant of activity.participants) {
            participantsIds.push(new ObjectId(participant.id.$oid));
        }

        const message = `${creator.name} scheduled activity ${activity.title}`;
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

        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    },

    edit: async ({request, params}) => {
        const session = await auth.api.getSession({headers: request.headers});
        if (!session?.user.id) {
            error(403, 'USer must be logged in to edit this activity');
        }
        const activity = await db.getActivity(String(params.id));
        if (!activity) {
            error(404, 'Activity not found');
        }
        if (activity.creator.$oid !== session.user.id) {
            error(403, 'User is not allowed to edit this activity');
        }
        const formData = await request.formData();
        let modifiedActivity: any = {};

        const image = formData.get('image');
        const defaultImg = String(formData.get('defaultImg') ?? '');
        const validDefaultImages = new Set([
            'cooking', 'dining', 'games', 'movie', 'study',
            'biking', 'camping', 'hiking', 'ice-skating',
            'christmas', 'halloween', 'new-year', 'valentines', 'birthday'
        ]);

        if (defaultImg && !validDefaultImages.has(defaultImg)) {
            return fail(400, { error: 'Invalid default image.' });
        }
        if (image instanceof File && image.size > 0) {
            if (image.size > 5 * 1024 * 1024) {
                return fail(400, { error: 'Image must be smaller than 5MB.' });
            }
            if (!image.type.startsWith('image/')) {
                return fail(400, { error: 'Invalid image type.' });
            }
            const blob = await put(`activities/${image.name}`, image, {
                access: 'public',
                addRandomSuffix: true,
                token: process.env.BLOB_READ_WRITE_TOKEN
            });
            modifiedActivity.image = blob.url;
            modifiedActivity.defaultImage = null;
        }
        else if (defaultImg) {
            modifiedActivity.image = null;
            modifiedActivity.defaultImage = defaultImg;
        }

        let formDate = formData.get('date');
		if (formDate) {
			let date = String(formDate);
			let timezone = String(formData.get('timezone') || 'UTC');
			let availableTZ = Intl.supportedValuesOf('timeZone');
			if (!availableTZ.includes(timezone)) {
				return fail(400, { error: 'Invalid timezone.' });
			}

			let today = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());			
			let [year, month, day] = date.split('-').map(Number);
			let parsedDate = new Date(Date.UTC(year, month - 1, day));

			let validDate = date.length === 10 && date[4] === '-' && date[7] === '-' &&
                parsedDate.getUTCFullYear() === year && parsedDate.getUTCMonth() === month - 1 && parsedDate.getUTCDate() === day;

			if (!validDate || date < today) {
				return fail(400, { error: 'Date must be today or a future date.' });
			}
		}

        for (const key of formData.keys()) {
            if (key === 'image'|| key === 'defaultImg' || key === 'timezone' || key === 'editFlag') {
                continue;
            }
            const val = formData.get(key);
            // console.log(key);

            if (key === 'size' && Number(val) !== 0) {
                modifiedActivity.size = Number(val);
            }
            else if (String(val) !== '') {
                modifiedActivity[key] = String(val);
                if (key === 'date') {
                    modifiedActivity[key] = new Date(`${String(val)}T00:00:00.000Z`);
                }
            }
        }

        await db.editActivity(modifiedActivity, String(params.id));

        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    }
} satisfies Actions;
