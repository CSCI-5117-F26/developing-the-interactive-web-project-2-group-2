<script lang="ts">
	import ProfileForm from '#lib/ProfileForm.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let { data } = $props();
	const profile = $derived(data.profile);
</script>

<ProfileForm profile={profile}/>