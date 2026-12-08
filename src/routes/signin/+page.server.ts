import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';
import type { Actions } from './$types';
import * as db from '#lib/server/mongodb.server.ts';
import { ObjectId } from 'mongodb';

export const actions = {
    login: async ({request}) => {
        const formData = await request.formData();
        const email = String(formData.get('email') ?? '').trim();
        const password = String(formData.get('password') ?? '').trim();

        try {
            await auth.api.signInEmail({
                body: {
					email,
					password,
					callbackURL: '/dashboard'
				}
            });
        } catch {
            return fail(400, { message: 'Login failed' });
        }
    },
    signup: async ({request}) => {
        const formData = await request.formData();
        const name = String(formData.get('name') ?? '').trim();
        const email = String(formData.get('email') ?? '').trim();
        const password = String(formData.get('password') ?? '').trim();

        try {
            const res = await auth.api.signUpEmail({
				body: {
                    name,
					email,
					password,
					callbackURL: '/onboarding'
				}
			});

            if (res) {
                const userId = res.user.id;
                const profile = {
                    name: name,
                    friends: [],
                    bio: '',
                    interests: [],
                    image: null,
                    accountId: new ObjectId(userId)
                }
                await db.createProfile(profile);
            }
        } catch {
            return fail(400, { message: 'Signup failed' });
        }
        return redirect(303, '/onboarding/profile');
    }
} satisfies Actions;
