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


<nav class="navbar" role="navigation" aria-label="main navigation">
	<div class="navbar-brand">
		<a id="logo" href={loggedIn ? resolve('/dashboard') : resolve('/')}>
			<figure class="image is-64x64">
				<img src={favicon} alt="Charms logo" />
				<span class="navbar-item">Charms</span>
			</figure>
		</a>
	</div>
	<div class="navbar-menu">
		<div class="navbar-start">
			<a class="navbar-item" href={resolve('/dashboard')}>Dashboard</a>
			<a class="navbar-item" href={resolve('/friends')}>Friends</a>
			<a class="navbar-item" href={resolve('/profile')}>Profile</a>
		</div>
	</div>
	<div class="navbar-end">
		<div class="navbar-item">
			{#if loggedIn}
				<button class="button is-primary" onclick={signout}>Logout</button>
			{/if}
		</div>
	</div>
</nav>


<style>
	#logo {
		font-weight: bold;
	}

	nav {
		display: flex;
		align-items: center;
		gap: var(--big-gap);
		justify-content: space-between;
		margin: var(--med-gap);
		padding: var(--small-gap) var(--med-gap);
		/*border: var(--border);*/
	}
</style>