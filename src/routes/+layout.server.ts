import { auth } from '#lib/auth.ts';
import { redirect } from '@sveltejs/kit';

export const ssr = false;

export async function load({request, url}) {
    const session = await auth.api.getSession({ headers: request.headers });
    const user = session?.user ?? null;
    const userId = String(session?.user.id);

    if (url.pathname == '/signin') {
        if (session) {
            redirect(303, '/dashboard');
        }
    } else if (url.pathname != '/') {
        if (!session) {
            redirect(303, '/signin');
        } else {
            return {user, userId};
        }
    }
}
