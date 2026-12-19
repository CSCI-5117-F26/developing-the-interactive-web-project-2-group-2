import type { Actions } from "./$types";
import type { PageServerLoad } from "./$types";
import { error } from "@sveltejs/kit";
import { auth } from "#lib/auth.ts";
import { fail } from "@sveltejs/kit";
import * as db from "#lib/server/mongodb.server.ts";
import { redirect } from "@sveltejs/kit";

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

        const formData = await request.formData();
        const modifiedProfile: any = {};
        for (const key of formData.keys()) {
            const value = String(formData.get(key) ?? '').trim()
            if (key != 'image' && value != '') {
                modifiedProfile[key] = value;
            }
        }

        const res = await db.editProfile(modifiedProfile, id);
        if (res) {
            redirect(303, '/onboarding/activities');
        }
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
