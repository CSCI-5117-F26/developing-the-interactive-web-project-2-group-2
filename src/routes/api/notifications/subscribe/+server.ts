import * as db from '#lib/server/mongodb.server.ts';
import {auth} from '#lib/auth.ts';
import { error } from '@sveltejs/kit';

export async function POST({request}) {
    const session = await auth.api.getSession({headers: request.headers});
    if (!session?.user.id) {
        error(400, 'User not logged in');
    }
    const id = session?.user.id;

    const {subscription} = await request.json();
    
    await db.addSubscription(subscription, id);

    return new Response("ok");
}
