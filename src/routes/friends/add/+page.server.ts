import * as db from '#lib/server/mongodb.server.js';
import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';


export const actions = {
	search: async({request}) => {
		const session = await auth.api.getSession({ headers: request.headers });
		const user = session?.user ?? null;
		const userId = String(session?.user.id);

		const formData = await request.formData();
		const query = String(formData.get('search') ?? '').trim();
		const results = await db.searchProfiles(query, userId);
		return {results: results};
	},

	addFriend: async({request, locals}) => {
		const formData = await request.formData();
		const targetAccId = String(formData.get('targetAccId') ?? '').trim();
		const userAccId = String(locals.user.id ?? locals.user._id ?? '').trim();

		if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }

		if (!targetAccId) {
            return fail(400, { message: "Missing target account ID" });
        }
		

		const success = await db.addfriend(userAccId, targetAccId);
		if (!success) {
            return fail(400, { message: "Failed to add friend" });
        }
	}
} satisfies Actions;
