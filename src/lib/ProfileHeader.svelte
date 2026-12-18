<script lang="ts">
	import ProfilePic from '#lib/ProfilePic.svelte';
	let { profile, count = 0, children } = $props();
</script>

<div class="media mb-4">
	<div class="media-left">
		<ProfilePic size={150} src={typeof profile?.image === 'string' ? profile.image : undefined} />
	</div>
	<div class="media-content">
		<h1 class="title is-4 mb-2">{profile.name}</h1>
		<p class="mb-2"><strong>{count}</strong> bucket list items</p>
		<p>{profile.bio}</p>
	</div>
	{#if children}
		<div class="media-right">{@render children()}</div>
	{/if}
</div>