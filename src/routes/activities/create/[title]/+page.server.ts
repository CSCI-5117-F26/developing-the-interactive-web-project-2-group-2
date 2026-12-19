import * as db from '#lib/server/mongodb.server.js';
import { put } from '@vercel/blob';
// import { env } from '$app/env/private';
import { ObjectId } from 'mongodb';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';

export const load: PageServerLoad = async ({ request, params }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session?.user?.id) {
        redirect(303, '/signin');
    }
	const friends = await db.getFriends(0, session.user.id);
	const title = params.title;
	return { friends, title };
};

export const actions = {
	create: async({request}) => {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session?.user?.id) {
			redirect(303, '/signin');
		}
		const formData = await request.formData();
		const title = String(formData.get('title') ?? '').trim();

		if (!title || title == '') {
			return fail(400, { error: 'Invalid activity title.' });
		}

		let date = null;
		if (formData.get('date')) {
			date = new Date(formData.get('date'));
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
		
		const image = formData.get('image');
		// console.log('Image:', image);
		// console.log('Image size:', image?.size);
		let imageUrl: string | null = null;
		if (!(image instanceof File) || image.size === 0) {
			return fail(400, { error: 'Select an image to upload.' });
		}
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
		// console.log('Uploaded image URL:', imageUrl);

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
			creator: new ObjectId(session?.user.id)
		}
		await db.createActivity(activity, participants);
		redirect(303, '/activities');
	}
} satisfies Actions;
