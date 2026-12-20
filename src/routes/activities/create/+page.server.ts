import * as db from '#lib/server/mongodb.server.js';
import { ObjectId } from 'mongodb';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';
import { put } from '@vercel/blob';


export const load: PageServerLoad = async ({ request, url }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	const friends = session?.user?.id ? await db.getFriends(0, session.user.id) : [];
	const defaultTitle = url.searchParams.get("title")?.trim() ?? "";
	return { friends, defaultTitle };
};

export const actions = {
	create: async({request}) => {
		const session = await auth.api.getSession({ headers: request.headers });
		const formData = await request.formData();
		const title = String(formData.get('title') ?? '').trim();

		if (title == '') {
			return fail(400, 'Bad Input');
		}

		let date = null;
		let formDate = formData.get('date');

		if (formDate) {
			date = String(formDate);
			let today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
			if (date.length !== 10 || date[4] !== '-' || date[7] !== '-' || date < today) {
				return fail(400, { error: 'Date must be today or a future date.' });
			}
		}

		const description = String(formData.get('description') ?? '').trim();
		const location = String(formData.get('location') ?? '').trim();
		const size = Number(formData.get('size'));

		const rawParticipants = String(formData.get('participants') || '[]');
		const selectedFriends: { id: string; name: string }[] = JSON.parse(rawParticipants);

		const participants: { id: string; name: string }[] = [];
		if (session?.user?.id && session?.user?.name) {
			participants.push({ id: session.user.id, name: session.user.name });
		}

		for (const friend of selectedFriends) {
			if (friend?.id && friend?.name && !participants.some((p) => p.id == friend.id)) {
				participants.push({ id: friend.id, name: friend.name });
			}
		}

		const charmColor = formData.get('charmColor');
		const charmEmoji = formData.get('charmEmoji');
		
		const image = formData.get('image');
		let imageUrl: string | null = null;
	
		if (image instanceof File && image.size > 0) {
			if (!image.type.startsWith('image/')) {
				return fail(400, { error: 'Invalid image type.' });
			}
			if (image.size > 5 * 1024 * 1024) {
				return fail(400, { error: 'Image must be smaller than 5MB.' });
			}
			const blob = await put(`activities/${image.name}`, image, {
				access: 'public',
				addRandomSuffix: true,
				token: process.env.BLOB_READ_WRITE_TOKEN
			});
			imageUrl = blob.url;
			// console.log('Uploaded activity image:', imageUrl);
		}
		const activity = {
			title: title,
			description: description,
			date: date,
			location: location,
			size: size,
			participants: [],
			image: imageUrl,
			scheduled: false,
			complete: false,
			creator: new ObjectId(session?.user.id),
			charmColor: charmColor,
			charmEmoji: charmEmoji
		}
		await db.createActivity(activity, participants);
		redirect(303, '/activities');
	}
} satisfies Actions;
