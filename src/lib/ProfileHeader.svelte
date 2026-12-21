<script lang="ts">
	import ProfilePic from '#lib/ProfilePic.svelte';

	let { profile, count = 0, charmCount = 0, friendCount = 0, showStats = true, children } = $props();
</script>

<div class="profile-header">
	<div class="avatar">
		<ProfilePic
			size={88}
			src={typeof profile?.image === 'string' ? profile.image : undefined}
		/>
	</div>
	<div class="profile-content">
		<h1>{profile?.name || 'Your Profile'}</h1>
		{#if showStats}
			<div class="profile-stats" aria-label="Profile stats">
				<span>{count} bucket list {count === 1 ? 'item' : 'items'}</span>
				<span>{charmCount} {charmCount === 1 ? 'charm' : 'charms'}</span>
				<span>{friendCount} {friendCount === 1 ? 'friend' : 'friends'}</span>
			</div>
		{/if}
		{#if profile?.bio}
			<p>{profile.bio}</p>
		{/if}
	</div>
	{#if children}
		<div class="profile-actions">{@render children()}</div>
	{/if}
</div>

<style>
	.profile-header {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-height: 7rem;
	}

	.avatar {
		flex: none;
	}

	.profile-content {
		min-width: 0;
		flex: 1;
	}

	h1 {
		margin: 0 0 0.35rem;
		font-family: 'Bitcount Grid Double', monospace;
		font-size: 1.5rem;
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.profile-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.45rem;
	}

	.profile-stats span {
		padding: 0.05rem 0.45rem;
		border: 1px solid var(--charm-black);
		border-radius: 999px;
		background: var(--charm-lime);
		font-size: 0.65rem;
		font-weight: 700;
	}

	p {
		margin: 0;
		font-size: 0.85rem;
	}

	.profile-actions {
		align-self: flex-start;
		padding-top: 0.35rem;
	}

	@media (max-width: 600px) {
		.profile-header {
			align-items: flex-start;
			flex-wrap: wrap;
			gap: 0.75rem;
		}

		.profile-content {
			flex-basis: calc(100% - 6rem);
		}

		.profile-actions {
			margin-left: auto;
			padding-top: 0;
		}
	}
</style>
