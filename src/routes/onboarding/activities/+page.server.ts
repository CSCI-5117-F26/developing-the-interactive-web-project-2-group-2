import * as db from '#lib/server/mongodb.server.ts';
import { auth } from "#lib/auth.ts";
import type { Actions } from './$types';
import { error, redirect } from '@sveltejs/kit';

export async function load({request}) {
    const session = await auth.api.getSession({headers: request.headers});
    const userId = session?.user.id;
    if (!userId) {
        error(400, 'User not found');
    }

    let activities = await db.getNewActivities(16, userId);
    return {activities: activities};
}

export const actions = {
    addActivities: async ({request}) => {
        const formData = await request.formData();  // key: checkboxes; if id appears it is checked
        if (formData.get('checkboxes')) {
            const session = await auth.api.getSession({ headers: request.headers });
            const checkboxes = Array(String(formData.get('checkboxes')));

            // send request to join activity to creators
            for (const activityId of checkboxes) {
                const activity = await db.getActivity(activityId);
                if (!activity) {
                    error(400, 'Activity selected does not exist');
                }

                const creator = activity.creator.$oid;
                const url = '/api/notifications/join';
                await fetch(url, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({activityId, notify: creator})
                });
            }

            // const res = await db.addParticipant(checkboxes, String(session?.user.id));
            // if (res == null) {
            //     error(400, 'Failed to identify user')
            // }
        }
        redirect(303, '/onboarding/create');
    }
} satisfies Actions;
