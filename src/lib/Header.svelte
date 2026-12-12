<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '#lib/auth-client.ts';
	import favicon from '#lib/assets/favicon.svg';

	let { loggedIn = false }: { loggedIn?: boolean } = $props();

	async function signout() {
		await authClient.signOut();
		await goto(resolve('/signin'), { refreshAll: true });
	}
</script>

<header>
	<a class="logo" href={loggedIn ? resolve('/dashboard') : resolve('/')}>
		<img src={favicon} alt="Charms logo" />
		<span>Charms</span>
	</a>
	<nav>
		<a href={resolve('/dashboard')}>Dashboard</a>
		<a href={resolve('/friends')}>Friends</a>
		<a href={resolve('/profile')}>Profile</a>
		{#if loggedIn}
			<button onclick={signout}>Logout</button>
		{/if}
	</nav>
</header>

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--big-gap);
		margin: var(--med-gap);
		padding: var(--small-gap) var(--med-gap);
		border: var(--border);
	}

	.logo {
		font-weight: bold;
	}

	nav {
		display: flex;
		align-items: center;
		gap: var(--big-gap);
	}
</style>