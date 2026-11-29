import { fail, redirect } from '@sveltejs/kit';
import { auth } from '#lib/auth.ts';
import type { Actions } from './$types';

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
            await auth.api.signUpEmail({
				body: {
                    name,
					email,
					password,
					callbackURL: '/onboarding'
				}
			});
        } catch {
            return fail(400, { message: 'Signup failed' });
        }
        return redirect(303, '/onboarding');
    }
} satisfies Actions;
