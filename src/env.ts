import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	MONGODB_URI:{},
	BETTER_AUTH_SECRET:{},
	BETTER_AUTH_URL:{public:true},
	VAPID_PUBLIC:{public:true},
	VAPID_PRIVATE:{},
	VAPID_SUBJECT:{}
});
