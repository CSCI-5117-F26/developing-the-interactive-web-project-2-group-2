<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
  	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';
	import { authClient } from "#lib/auth-client.js";
	import { goto } from '$app/navigation';

	let { children, data }: LayoutProps = $props();

	async function signout() {
		await authClient.signOut();
		await goto(resolve('/signin'), { refreshAll: true });
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div id='header'>
	<a href={resolve('/dashboard')}>Dashboard</a>
	<a href={resolve('/friends')}>Friends</a>
	<a href={resolve('/profile')}>Profile</a>
	{#if data.user}
		<button onclick={async()=>{await signout();}}>Logout</button>
	{/if}
</div>

{@render children()}
