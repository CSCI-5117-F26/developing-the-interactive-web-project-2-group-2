<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '#lib/auth-client.ts';
	import favicon from '#lib/assets/favicon.svg';
	import { VAPID_PUBLIC } from '$app/env/public';
	import Modal from './Modal.svelte';

	let { loggedIn = false }: { loggedIn?: boolean } = $props();
	let showModal = $state(false);

	async function signout() {
		await authClient.signOut();
		await goto(resolve('/signin'), { refreshAll: true });
	}

	async function enableNotifications() {
		// if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
		// 	showModal = true;
		// 	return;
		// }

		// const permissions = await Notification.requestPermission();
		// if (permissions != "granted") {
		// 	showModal = true;
		// 	return;
		// };

		const registration = await navigator.serviceWorker.ready;
		const subscription = await registration.pushManager.subscribe({
			userVisibleOnly: true,
			applicationServerKey: VAPID_PUBLIC
		});

		await fetch('/api/notifications/subscribe', {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({subscription: subscription})
		});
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
			<button onclick={enableNotifications} id='notificationButton'>Notifications</button>
			<button onclick={signout}>Logout</button>
		{/if}
	</nav>
</header>

<Modal bind:showModal>
	<p>Push notifications are disabled or not supported by the browser</p>
</Modal>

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