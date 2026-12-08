import * as db from '#lib/server/mongodb.server.js';
import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';

export const actions = {
    create: async({request}) => {       // TODO: change to using api endpoint instead of form action to reduce duplicated code
        const session = await auth.api.getSession({ headers: request.headers });
        const formData = await request.formData();
        const title = String(formData.get('title') ?? '').trim();
        const description = String(formData.get('description') ?? '').trim();

        if (title == '' || description == '') {
            return fail(400, 'Bad Input');
        }

        let date = null;
        if (formData.get('date')) {
            date = new Date(formData.get('date'));
        }

        const location = String(formData.get('location') ?? '').trim();
        const size = Number(formData.get('size'));

        const participants = [{
            id: session?.user.id,
            name: session?.user.name
        }]
        
        const image = formData.get('image');
        // console.log(image);
        // TODO: get image and lsit of participants

        const activity = {
            title: title,
            description: description,
            date: date,
            location: location,
            size: size,
            participants: [],
            image: null,
            scheduled: false,
            complete: false
        }
        await db.createActivity(activity, participants);
        redirect(303, '/onboarding/friends');
    }
} satisfies Actions;
