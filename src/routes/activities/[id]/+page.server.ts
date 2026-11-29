import type { Actions } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import * as db from '#lib/server/mongodb.server.ts';

export const load: PageLoad = async ({parent, params}) => {
    // const {userId} = await parent();
    const activity = await db.getActivity(params.id);
    if (activity == null) {
        error(404, 'Activity not found');
    }
    return {activity};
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
    },

    edit: async ({request, params}) => {
        const formData = await request.formData();
        let modifiedActivity: any = {};

        for (const key of formData.keys()) {
            if (key == 'image' && formData.get(key).size == 0) {
                // TODO: update image in db
                console.log('update image to db');
            } else if (key == 'size' && Number(formData.get(key)) != 0) {
                modifiedActivity.size = Number(formData.get(key));
            } else if (String(formData.get(key)) != '' && key != 'date') {
                modifiedActivity[key] = String(formData.get(key));
                // TODO: update date
                // if (String(formData.get(key)) == 'date') {
                //     modifiedActivity.key = new Date(String(formData.get(key)));
                // }
            }
        }

        const res = await db.editActivity(modifiedActivity, String(params.id));
        if (!res) {
            error(400, 'Could not edit task');
        }

        redirect(303, resolve('/activities/[id]', {id: String(params.id)}));
    }
} satisfies Actions;
