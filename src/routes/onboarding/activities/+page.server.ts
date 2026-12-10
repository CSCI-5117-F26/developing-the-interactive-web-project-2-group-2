import * as db from '#lib/server/mongodb.server.ts';
import { auth } from "#lib/auth.ts";
import type { Actions } from './$types';
import { error, redirect } from '@sveltejs/kit';

export async function load({request}) {
    let activities = await db.getNewActivities(8);
    return {activities: activities};
}

export const actions = {
    addActivities: async ({request}) => {
        const formData = await request.formData();  // key: checkboxes; if id appears it is checked
        if (formData.get('checkboxes')) {
            const session = await auth.api.getSession({ headers: request.headers });
            const checkboxes = Array(String(formData.get('checkboxes')));

            const res = await db.addParticipant(checkboxes, String(session?.user.id));
            if (res == null) {
                error(400, 'Failed to identify user')
            }
        }
        redirect(303, '/onboarding/create');
    }
} satisfies Actions;
