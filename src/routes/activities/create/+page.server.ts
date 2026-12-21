import * as db from '#lib/server/mongodb.server.js';
import { ObjectId } from 'mongodb';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';
import { put } from '@vercel/blob';

import christmasImg from '#lib/assets/activities/celebrations/christmas.png';
import halloweenImg from '#lib/assets/activities/celebrations/halloween.jpg';
import newYearImg from '#lib/assets/activities/celebrations/new_year.png';
import valentinesImg from '#lib/assets/activities/celebrations/valentine.png';
import birthdayImg from '#lib/assets/activities/celebrations/birthday.png';

import cookingImg from '#lib/assets/activities/indoor/cooking.png';
import diningImg from '#lib/assets/activities/indoor/dining.png';
import gamesImg from '#lib/assets/activities/indoor/games.png';
import movieImg from '#lib/assets/activities/indoor/movie.png';
import studyImg from '#lib/assets/activities/indoor/study.png';

import bikingImg from '#lib/assets/activities/outdoor/bicyling.png';
import campingImg from '#lib/assets/activities/outdoor/camping.jpg';
import hikingImg from '#lib/assets/activities/outdoor/hiking.png';
import iceSkatingImg from '#lib/assets/activities/outdoor/ice_skating.png';

let defaultImgs: Record<string, string> = {
    cooking: cookingImg,
    dining: diningImg,
    games: gamesImg,
    movie: movieImg,
    study: studyImg,
    biking: bikingImg,
    camping: campingImg,
    hiking: hikingImg,
    'ice-skating': iceSkatingImg,
    christmas: christmasImg,
    halloween: halloweenImg,
    'new-year': newYearImg,
    valentines: valentinesImg,
    birthday: birthdayImg
};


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
		else if (defaultImg) {
			if (!defaultImgs[defaultImg]) {
				return fail(400, { error: 'Invalid default image.' });
			}
			imageUrl = defaultImgs[defaultImg];	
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
