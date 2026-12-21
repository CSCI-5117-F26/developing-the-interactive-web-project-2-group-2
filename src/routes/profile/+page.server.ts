import type { Actions } from "./$types";
import type { PageServerLoad } from "./$types";
import { error } from "@sveltejs/kit";
import { auth } from "#lib/auth.ts";
import { fail } from "@sveltejs/kit";
import * as db from "#lib/server/mongodb.server.ts";
import { redirect } from "@sveltejs/kit";
import { put } from '@vercel/blob';

import blueStarImg from '#lib/assets/profile/blueStar.jpg';
import bunnyImg from '#lib/assets/profile/bunny.jpg';
import catImg from '#lib/assets/profile/cat.jpg';
import duckImg from '#lib/assets/profile/duck.jpg';
import penguinImg from '#lib/assets/profile/penguin.jpg';
import pinkStarImg from '#lib/assets/profile/pinkStar.jpg';

export const load: PageServerLoad = async ({ request, locals }) => {
    if (!locals.user) redirect(303, '/signin');
    const uid = locals.user.id;
    const pastActivities = await db.getPastActivities(0, [uid]);
    const profile = await db.getProfile(uid);
    return {profile, pastActivities};
};

export const actions: Actions = {
    editProfile: async ({request, locals}) => {
        const session = await auth.api.getSession({ headers: request.headers });
		const userId = session?.user?.id ?? locals?.user?.id;

        if (!userId) {
			redirect(303, "/signin");
		}

        let defaultProfiles: Record<string, string> = {
            'blue-star': blueStarImg,
            bunny: bunnyImg,
            cat: catImg,
            duck: duckImg,
            penguin: penguinImg,
            'pink-star': pinkStarImg
        };

        const formData = await request.formData();
        const defaultProfile = String(formData.get('defaultProfile') ?? '');
		const name = String(formData.get("name") ?? "").trim();
        if (!name) {
			return fail(400, "Must input a name");
		}
		const bio = String(formData.get("bio") ?? "").trim();

		const image = formData.get("image"); 
        let imageUrl: string | null = null;
        if (image instanceof File && image.size > 0) {
            if (!image.type.startsWith('image/')) {
                return fail(400, { message: 'Invalid image type.' });
            }
            if (image.size > 5 * 1024 * 1024) {
                return fail(400, { message: 'Image must be smaller than 5MB.' });
            }
            const blob = await put(`profiles/${userId}/${image.name}`, image, {
                access: 'public',
                addRandomSuffix: true,
                token: process.env.BLOB_READ_WRITE_TOKEN
            });
            imageUrl = blob.url;
        }
        else if (defaultProfile){
            if (!defaultProfiles[defaultProfile]) {
            return fail(400, { message: 'Invalid default avatar.' });
        }
        imageUrl = defaultProfiles[defaultProfile];
        }

        const modifiedProfile = {name, bio, ...(imageUrl ? { image: imageUrl } : {}) };

        const updated = await db.editProfile(modifiedProfile, String(userId));
		if (!updated) {
			return fail(400, { message: "Failed to update profile" });
		}
        return { success: true };
    },

    addBucketlist: async ({request, locals}) => {
        const formData = await request.formData();
        const bucketlistItem = String(formData.get("bucketlistInput") ?? '').trim();
        if (!locals.user?.id) {
            redirect(303, '/signin');
        }
        const userAccId = locals.user.id;

        if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }

        if (!bucketlistItem) {
            return fail(400, { message: "Empty bucketlist item" });
        }
        

        const success = await db.addBucketlist(userAccId, bucketlistItem);
        if (!success) {
            return fail(400, { message: "Failed to add friend" });
        }
    },

    removeBucketlist: async ({request, locals}) => {
        const formData = await request.formData();
        const bucketlistText = String(formData.get("bucketlistText") ?? '').trim();
        if (!locals.user?.id) {
            redirect(303, '/signin');
        }
        const userAccId = locals.user.id;

        if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }

        if (!bucketlistText) {
            return fail(400, { message: "Empty bucketlist item text" });
        }

        const success = await db.removeBucketlist(userAccId, bucketlistText);
        if (!success) {
            return fail(400, { message: "Failed to remove bucketlist item" });
        }
    },

    toggleBucketlistPrivacy: async ({request, locals}) => {
        const formData = await request.formData();
        const bucketlistText = String(formData.get("bucketlistText") ?? '').trim();
        if (!locals.user?.id) {
            redirect(303, '/signin');
        }
        const userAccId = locals.user.id;

        if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }

        if (!bucketlistText) {
            return fail(400, { message: "Empty bucketlist item text" });
        }

        const success = await db.toggleBucketlistPrivacy(userAccId, bucketlistText);
        if (!success) {
            return fail(400, { message: "Failed to toggle bucketlist item privacy" });
        }
    }
};

