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
            return fail(400, "Unauthorized");
        }    

        const profile = await db.getProfile(String(session.user.id));

        return {profile};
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
    }
};