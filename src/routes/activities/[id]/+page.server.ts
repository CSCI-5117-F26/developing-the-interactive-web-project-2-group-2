import type { Actions, PageServerLoad } from './$types';
import { error, redirect, fail } from '@sveltejs/kit';
import { put } from '@vercel/blob';
import { env } from '$app/env/private';
import { resolve } from '$app/paths';
import * as db from '#lib/server/mongodb.server.ts';
import { auth } from '#lib/auth.ts';

export const load: PageServerLoad = async ({request, params}) => {
    const session = await auth.api.getSession({ headers: request.headers });
    const activity = await db.getActivity(params.id);
    if (activity == null) {
        error(404, 'Activity not found');
    }

    const userId = session?.user.id;
    const availableFriends = session?.user?.id ? await db.getFriends(0, session.user.id) : [];

    for (const friend of availableFriends) {
        const participant = {
            id: friend.accountId,
            name: friend.name
        };
        // console.log(participant);

        const idx = activity.participants.indexOf(participant);
        // console.log(idx);
        if (idx != -1) {
            availableFriends.splice(idx, 1);
        }
    }
    // console.log(availableFriends);
    // console.log(activity.participants);

	return { activity, availableFriends, userId };
}

export const actions = {
    scheduled: async ({request, params}) => {
        const session = await auth.api.getSession({headers: request.headers});
        if (!session?.user.id) {
            error(400, 'User is not allowed to schedule activity');
        }

        const formData = await request.formData();
        const id = String(formData.get('id'));

        const res = await db.scheduleActivity(id);
        if (res == false) {
            error(400, 'Could not schedule task');
        }
        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    },

    edit: async ({request, params}) => {
        const session = await auth.api.getSession({headers: request.headers});
        if (!session?.user.id) {
            error(400, 'User is not allowed to edit activity');
        }

        const formData = await request.formData();
        let modifiedActivity: any = {};
        const image = formData.get('image');
        if (!image || image.size === 0) {
            return fail(400, { error: 'Please select an image to upload.' });
        }
        if (image.size > 5 * 1024 * 1024) {
            return fail(400, { error: 'Image must be smaller than 5MB.' });
        }
        const blob = await put(`activities/${image.name}`, image, {
            access: 'public',
            addRandomSuffix: true,
            token: process.env.BLOB_READ_WRITE_TOKEN // BLOB_READ_WRITE_TOKEN typically fails to load in SvelteKit because the @vercel/blob SDK defaults to reading process.env.BLOB_READ_WRITE_TOKEN (based on google search results), but it is actually stored in env.BLOB_READ_WRITE_TOKEN.
        });
        modifiedActivity.image = blob.url;

        for (const key of formData.keys()) {
            if (key === 'image') {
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
                    modifiedActivity[key] = new Date(String(val));
                }
            }
        }

        await db.editActivity(modifiedActivity, String(params.id));

        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    }
} satisfies Actions;
