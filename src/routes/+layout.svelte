<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import Header from '#lib/Header.svelte';
	import type { LayoutProps } from './$types';
	import { afterNavigate } from '$app/navigation';

	afterNavigate(async () => {
		if ('serviceWorker' in navigator) {
			const registration = await navigator.serviceWorker.getRegistration();
			await registration?.update();
		}
	});

	let { children, data }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bulma@1.0.4/css/bulma.min.css">
</svelte:head>

<Header loggedIn={Boolean(data.user)} />

<main>
	{@render children()}
</main>

