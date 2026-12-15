import * as db from '#lib/server/mongodb.server.ts';
import {auth} from '#lib/auth.js';
import { error } from '@sveltejs/kit';

export async function DELETE({request}) {
    const session = await auth.api.getSession({ headers: request.headers });
    const userId = session?.user.id;
    if (!userId) {
        error(400, 'User must be creator to delete activity');
    }

    const {id} = await request.json();
    const res = await db.deleteActivity(id);

    if (!res) {
        error(400, 'Failed to delete');
    }

    return Response.json({success: res});
}
