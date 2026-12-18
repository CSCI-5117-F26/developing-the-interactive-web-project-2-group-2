import type { Actions } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { fail } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';

export const load: PageLoad = async ({params, locals}) => {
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
        const formData = await request.formData();
        const targetAccId = String(formData.get('targetAccId') ?? '').trim();
        const userAccId = String(locals.user.id ?? locals.user._id ?? '').trim();

        if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }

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
