import type { Actions } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import * as db from '#lib/server/mongodb.server.ts';

export const load: PageLoad = async ({parent, params}) => {
    // const {userId} = await parent();
    const profile = await db.getProfile(params.id);
    if (profile == null) {
        error(404, 'Profile not found');
    }
    return {profile};
}

export const actions = {
    scheduled: async ({request, params}) => {
        const formData = await request.formData();
        const id = String(formData.get('id'));

        const res = await db.scheduleActivity(id);
        if (res == false) {
            error(400, 'Could not schedule task');
        }
        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    }
} satisfies Actions;
