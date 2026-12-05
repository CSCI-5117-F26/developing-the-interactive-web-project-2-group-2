import * as db from '#lib/server/mongodb.server.js';
import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';


export const actions = {
	search: async({request}) => {
		// TODO: only display profiles that AREN'T already added by this user?
		const formData = await request.formData();
		const query = String(formData.get('search') ?? '').trim();
		const results = await db.searchProfiles(query);
		return {results: results};
	}
} satisfies Actions;
