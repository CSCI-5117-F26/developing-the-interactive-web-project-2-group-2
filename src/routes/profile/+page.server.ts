import type { Actions } from "./$types";
import type { PageServerLoad } from "./$types";
import { error } from "@sveltejs/kit";
import { auth } from "#lib/auth.ts";
import { fail } from "@sveltejs/kit";
import * as db from "#lib/server/mongodb.server.ts";
import { redirect } from "@sveltejs/kit";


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

        const formData = await request.formData();
		const name = String(formData.get("name") ?? "").trim();
		const bio = String(formData.get("bio") ?? "").trim();
		const imageFile = formData.get("image");    // TODO: excluded for now, include when setting up images

        if (!name) {
			return fail(400, "Must input a name");
		}

        const modifiedProfile = {name, bio};

        const updated = await db.editProfile(modifiedProfile, String(userId));

		if (!updated) {
			return fail(400, { message: "Failed to update profile" });
		}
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

