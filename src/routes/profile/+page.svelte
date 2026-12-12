<script lang="ts">
	import ProfileForm from '#lib/ProfileForm.svelte';

	let { data } = $props();
	const profile = $derived(data.profile);
</script>

<ProfileForm profile={profile}/>