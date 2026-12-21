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

		if (title == '' || !title) {
			return fail(400, { error: 'Invalid title.' });
		}

		let date: Date | null = null;
		let formDate = formData.get('date');
		if (formDate) {
			let dateStr = String(formDate);
			let timezone = String(formData.get('timezone') || 'UTC');
			let availableTZ = Intl.supportedValuesOf('timeZone');
			if (timezone !== 'UTC' && !availableTZ.includes(timezone)) {
				return fail(400, { error: 'Invalid timezone.' });
			}

			let today = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
			let [year, month, day] = dateStr.split('-').map(Number);
			let parsedDate = new Date(Date.UTC(year, month - 1, day));

			let validDate = dateStr.length === 10 && dateStr[4] === '-' && dateStr[7] === '-' &&
                parsedDate.getUTCFullYear() === year && parsedDate.getUTCMonth() === month - 1 && parsedDate.getUTCDate() === day;

			if (!validDate || dateStr < today) {
				return fail(400, { error: 'Date must be today or a future date.' });
			}
			date = new Date(`${dateStr}T00:00:00.000Z`);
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
		const defaultImg = String(formData.get('defaultImg') ?? '');
		let imageUrl: string | null = null;

		const validDefaultImages = new Set([
			'cooking',
			'dining',
			'games',
			'movie',
			'study',
			'biking',
			'camping',
			'hiking',
			'ice-skating',
			'christmas',
			'halloween',
			'new-year',
			'valentines',
			'birthday'
		]);
	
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
		else if (defaultImg && !validDefaultImages.has(defaultImg)) {
			return fail(400, { error: 'Invalid default image.' });
		}
		const activity = {
			title,
			description,
			date,
			location,
			size,
			participants: [],
			image: imageUrl,
			defaultImage: imageUrl ? null : (defaultImg || null),
			scheduled: false,
			complete: false,
			creator: new ObjectId(session?.user.id),
			charmColor,
			charmEmoji
		};
		await db.createActivity(activity, participants);
		redirect(303, '/activities');
	}
} satisfies Actions;
