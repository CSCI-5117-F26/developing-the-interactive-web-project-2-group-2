import * as db from '#lib/server/mongodb.server.ts';
import type { Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';

export const actions = {
	search: async ({ request }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		const formData = await request.formData();
		const query = String(formData.get('search') ?? '');
		const currentUserId = session?.user?.id ?? '';

		const results = await db.searchProfiles(query, currentUserId);
		return { results };
	},

	addFriend: async ({ request }) => {
		const session = await auth.api.getSession({ headers: request.headers });
		const formData = await request.formData();
		const targetAccId = String(formData.get('targetAccId') ?? '');
		const currentUserId = session?.user?.id ?? '';

		if (!currentUserId || !targetAccId) {
			return fail(400, { error: 'Missing account information.' });
		}

		const ok = await db.addFriend(currentUserId, targetAccId);
		if (!ok) {
			return fail(400, { error: 'Could not add friend.' });
		}

		return { added: true, targetAccId };
	}
} satisfies Actions;

