import type { Actions } from "./$types";
import type { PageServerLoad } from "./$types";
import { error } from "@sveltejs/kit";
import { auth } from "#lib/auth.ts";
import { fail } from "@sveltejs/kit";
import * as db from "#lib/server/mongodb.server.ts";
import { redirect } from "@sveltejs/kit";
import { put } from '@vercel/blob';
import { defaultProfiles } from '#lib/profileImages.ts';

export const load: PageServerLoad = async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
        return error(400, "Unauthorized");
    }    
    
    const profile = await db.getProfile(String(session.user.id));
    return {profile};
};

export const actions = {
    editProfile: async ({request}) => {
        const session = await auth.api.getSession({ headers: request.headers });
        const id = session?.user.id;
        if (!id) {
            redirect(303, '/signin');
        }
        const formData = await request.formData();
        const defaultProfile = String(formData.get('defaultProfile') ?? '');
        const name = String(formData.get('name') ?? '').trim();
        const bio = String(formData.get('bio') ?? '').trim();
        if (!name) {
            return fail(400, { message: 'Must input a name.' });
        }
        const image = formData.get("image"); 
        let imageUrl: string | null = null;
        if (image instanceof File && image.size > 0) {
            if (!image.type.startsWith('image/')) {
                return fail(400, { message: 'Invalid image type.' });
            }
            if (image.size > 5 * 1024 * 1024) {
                return fail(400, { message: 'Image must be smaller than 5MB.' });
            }
            const blob = await put(`profiles/${id}/${image.name}`, image, {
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

        const res = await db.editProfile(modifiedProfile, String(id));
        if (!res) {
            return fail(400, { message: 'Failed to update profile.' });
        }
        redirect(303, '/onboarding/activities');
    },

    addBucketlist: async ({ request }) => {
        const session = await auth.api.getSession({ headers: request.headers });
        const formData = await request.formData();
        const bucketlistItem = String(formData.get("bucketlistInput") ?? '').trim();
        const userAccId = String(session?.user.id ?? '').trim();
    
        if (!userAccId) {
            return fail(400, { message: "Missing user account ID" });
        }
        if (!bucketlistItem) {
            return fail(400, { message: "Empty bucketlist item" });
        }
    
        const success = await db.addBucketlist(userAccId, bucketlistItem);
        if (!success) {
            return fail(400, { message: "Failed to add bucketlist item" });
        }
    },
    
    removeBucketlist: async ({ request }) => {
        const session = await auth.api.getSession({ headers: request.headers });
        const formData = await request.formData();
        const bucketlistText = String(formData.get("bucketlistText") ?? '').trim();
        const userAccId = String(session?.user.id ?? '').trim();
    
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
    }
    
} satisfies Actions;
