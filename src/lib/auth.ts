import { betterAuth } from "better-auth";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { getRequestEvent } from "$app/server";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { client } from "#lib/server/mongodb.server.ts"; // your mongodb client
import { BETTER_AUTH_SECRET } from '$app/env/private';

export const auth = betterAuth({
    database: mongodbAdapter(client.db('project2'), { client }),
    emailAndPassword: { 
        enabled: true, 
    },
    advanced: {
        database: {
            joins: true,
        },
    },
    secret: BETTER_AUTH_SECRET,
    plugins: [sveltekitCookies(getRequestEvent)] // make sure this is the last plugin in the array
});
