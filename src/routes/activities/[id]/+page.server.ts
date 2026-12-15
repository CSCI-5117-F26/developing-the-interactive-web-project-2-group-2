import type { Actions, PageServerLoad } from './$types';
import { error, redirect } from '@sveltejs/kit';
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

        for (const key of formData.keys()) {
            if (key == 'image' && formData.get(key).size == 0) {
                // TODO: update image in db
                console.log('update image to db');
            } else if (key == 'size' && Number(formData.get(key)) != 0) {
                modifiedActivity.size = Number(formData.get(key));
            } else if (String(formData.get(key)) != '') {
                modifiedActivity[key] = String(formData.get(key));
                if (key == 'date') {
                    modifiedActivity[key] = new Date(String(formData.get(key)));
                }
            }
        }

        const res = await db.editActivity(modifiedActivity, String(params.id));
        if (!res) {
            error(400, 'Could not edit task');
        }

        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    },

    join: async ({request}) => {
        console.log('sending request to join activity to owner');
        // push/send notification to creator of activity
    }
} satisfies Actions;
