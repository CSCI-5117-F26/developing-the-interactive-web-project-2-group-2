<script lang="ts">
	import './layout.css';
	import '#lib/styles.css';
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
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
	<link
		href="https://fonts.googleapis.com/css2?family=Bitcount+Grid+Double:wght@400..700&display=swap"
		rel="stylesheet"
	/>
	<link href="https://fonts.googleapis.com/css2?family=Bitcount+Grid+Double:wght@100..900&family=Noto+Sans:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bulma@1.0.4/css/bulma.min.css">
</svelte:head>

<Header loggedIn={Boolean(data.user)} />

<main>
	{@render children()}
</main>

