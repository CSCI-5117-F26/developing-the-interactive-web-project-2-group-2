import type { Actions, PageServerLoad  } from './$types';
import { error, redirect, fail } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';
import { ObjectId } from 'mongodb';


export const load: PageServerLoad = async ({params, locals}) => {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    const friendId = params.id;
    if (uid === friendId) redirect(303, '/profile')
    const userProfile = await db.getProfile(uid);
    const isFriend = userProfile?.friends?.some((id) => (id?.$oid ?? id) === friendId) ?? false;
    const profile = await db.getProfile(new ObjectId(friendId));
    if (profile == null) {
        error(404, 'Profile not found');
    }
    const upcomingActivities = await db.getUpcomingActivities(4, [uid, friendId]);
    const pastActivities = await db.getPastActivities(0, [uid, friendId]);
    return {profile, isFriend, upcomingActivities, pastActivities};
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
    },
    addFriend: async({request, locals}) => {
        if (!locals.user) {
            redirect(303, '/signin');
        }
        const userAccId = locals.user.id;

        const formData = await request.formData();
        const targetAccId = String(formData.get('targetAccId') ?? '').trim();

        if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }

        if (!targetAccId) {
            return fail(400, { message: "Missing target account ID" });
        }

        const success = await db.addFriend(userAccId, targetAccId);
        if (!success) {
            return fail(400, { message: "Failed to add friend" });
        }

        return { added: true, targetAccId };
    }
} satisfies Actions;
