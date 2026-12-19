// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { auth } from "#lib/auth.ts";

declare global {
	namespace App {
		interface Locals {
			session: AuthSession["session"] | null;
			user: AuthSession["user"] | null;
		}
	}
}

export {};
