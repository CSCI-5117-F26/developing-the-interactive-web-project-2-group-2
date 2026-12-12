import type { Actions } from './$types';
import type { PageServerLoad } from "./$types";
import { error } from "@sveltejs/kit";
import { auth } from '#lib/auth.ts';
import { fail } from '@sveltejs/kit';
import * as db from '#lib/server/mongodb.server.ts';


    export const load: PageServerLoad = async ({ request }) => {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session) {
            return fail(400, 'Unauthorized');
        }    

        const profile = await db.getProfile(String(session.user.id));

        return {profile};
    };

export const actions: Actions = {
    toggleTask: async ({request}) => {return await toggleTaskAction(request)},
    editTask: async ({request}) => {return await editTaskAction(request)},
    deleteTask: async ({request}) => {return await deleteTaskAction(request)}
};