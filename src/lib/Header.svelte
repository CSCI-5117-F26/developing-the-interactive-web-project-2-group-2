<script lang="ts">
	import BellRing from '@lucide/svelte/icons/bell-ring';
	import BellOff from '@lucide/svelte/icons/bell-off';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '#lib/auth-client.ts';
	import favicon from '#lib/assets/favicon.svg';
	import { VAPID_PUBLIC } from '$app/env/public';
	import Modal from './Modal.svelte';

	let { loggedIn = false }: { loggedIn?: boolean } = $props();
	let showModal = $state(false);
	let isSubscribed = $state(false);

	async function signout() {
		await authClient.signOut();
		await goto(resolve('/signin'), { refreshAll: true });
	}

	onMount(async () => {
		if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
		const registration = await navigator.serviceWorker.ready;
		const existing = await registration.pushManager.getSubscription();
		if (existing) {
			isSubscribed = true;
		}
	});

	async function enableNotifications() {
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

		if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
		const existing = await registration.pushManager.getSubscription();
		if (existing) {
			isSubscribed = true;
		}
	}
</script>

<nav class="navbar" role="navigation" aria-label="main navigation">
	<div class="navbar-brand">
		<a id="logo" href={loggedIn ? resolve('/dashboard') : resolve('/')}>
			<figure class="image is-64x64">
				<img src={favicon} alt="Charms logo"/>
			</figure>
		</a>
	</div>
	<div class="navbar-menu">
		<div class="navbar-start">
			<a class="navbar-item" href={resolve('/dashboard')}>Dashboard</a>
			<a class="navbar-item" href={resolve('/activities')}>Activities</a>
			<a class="navbar-item" href={resolve('/friends')}>Friends</a>
			<a class="navbar-item" href={resolve('/profile')}>Profile</a>
		</div>
	</div>
	<div class="navbar-end">
		<div class="navbar-item">
			{#if loggedIn}
				<button
					class="button {isSubscribed ? 'is-success' : ''}"
					onclick={enableNotifications}
					// could make it so disabled={isSubscribed}
					id="notificationButton"
				>
					{#if isSubscribed}
					<BellRing />
					{:else}
					<BellOff />
					{/if}
					
					<!-- {isSubscribed ? 'Notifications On ✓' : 'Notifications'} -->
				</button>
				<button class="button is-primary" onclick={signout}>Logout</button>
			{/if}
		</div>
	</div>
</nav>

<Modal bind:showModal>
	<p>Push notifications are disabled or not supported by the browser</p>
</Modal>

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
		border: var(--charm-border);
	}
</style>