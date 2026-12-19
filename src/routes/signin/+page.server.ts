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
        // return email in failure so it can be repopulated
        if (!email || !password) return fail(400, { message: 'Please enter your email and password', email });

        try {
            await auth.api.signInEmail({
                body: {
					email,
					password,
					callbackURL: '/dashboard'
				}
            });
        } catch (e) {
            return fail(400, { message: e.body.message ?? 'Login Failed' });
        }
    },
    signup: async ({request}) => {
        const formData = await request.formData();
        const name = String(formData.get('name') ?? '').trim();
        const email = String(formData.get('email') ?? '').trim();
        const password = String(formData.get('password') ?? '').trim();

        if (!name || !email || !password) return fail(400, { message: 'Please enter your name, email, and password' });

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
                    image: null,
                    accountId: new ObjectId(userId)
                }
                await db.createProfile(profile);
            }
        } catch (e) {
            return fail(400, { message: e.body.message ?? 'Signup Failed' });
        }
        return redirect(303, '/onboarding/profile');
    }
} satisfies Actions;
