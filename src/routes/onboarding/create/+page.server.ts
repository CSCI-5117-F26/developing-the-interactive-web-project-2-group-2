import * as db from '#lib/server/mongodb.server.js';
import { ObjectId } from 'mongodb';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';
import { put } from '@vercel/blob';

export const load: PageServerLoad = async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    const friends = session?.user?.id ? await db.getFriends(0, session.user.id) : [];
    return { friends };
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
        if (formData.get('date')) {
            date = new Date(formData.get('date'));
        }

        const description = String(formData.get('description') ?? '').trim();
        const location = String(formData.get('location') ?? '').trim();
        const size = Number(formData.get('size'));

        const participants = [{
            id: session?.user.id,
            name: session?.user.name
        }]
        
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
            creator: new ObjectId(session?.user.id)
        }
        await db.createActivity(activity, participants);
        redirect(303, '/onboarding/friends');
    }
} satisfies Actions;
