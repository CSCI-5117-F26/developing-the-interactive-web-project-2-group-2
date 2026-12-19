import type { Actions, PageServerLoad  } from './$types';
import { error, redirect, fail } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';

export const load: PageServerLoad = async ({params, locals}) => {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    const friendId = params.id;
    const profile = await db.getProfile(friendId);
    if (profile == null) {
        error(404, 'Profile not found');
    }
    const upcomingActivities = await db.getUpcomingActivities(4, [uid, friendId]);
    const pastActivities = await db.getPastActivities(0, [uid, friendId]);
    return {profile, upcomingActivities, pastActivities};
}

export const actions = {
    removeFriend: async ({request, locals}) => {
        if (!locals.user) {
            redirect(303, '/signin');
        }
        const formData = await request.formData();
        const targetAccId = String(formData.get('targetAccId') ?? '').trim();
        const userAccId = locals.user.id;

        if (!targetAccId) {
            return fail(400, { message: "Missing target account ID" });
        }

        const success = await db.removeFriend(userAccId, targetAccId);
        if (!success) {
            return fail(400, { message: "Failed to remove friend" });
        }
        redirect(303, '/friends');
    }
} satisfies Actions;
