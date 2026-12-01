import type { Actions } from './$types';
import * as db from '#lib/server/mongodb.server.ts';
import { auth } from '#lib/auth.ts';
import { redirect } from '@sveltejs/kit';

export const actions = {
    editProfile: async ({request}) => {
        const session = await auth.api.getSession({ headers: request.headers });
        const id = session?.user.id;

        const formData = await request.formData();
        const modifiedProfile: any = {};
        for (const key of formData.keys()) {
            const value = String(formData.get(key) ?? '').trim()
            if (key != 'image' && value != '') {
                modifiedProfile[key] = value;
            }
        }

        const res = await db.editProfile(modifiedProfile, id);
        if (res) {
            redirect(303, '/onboarding/activities');
        }
    }
} satisfies Actions;
