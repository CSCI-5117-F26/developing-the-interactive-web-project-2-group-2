<script lang="ts">
	import { resolve } from '$app/paths';
	import ActivityCard from '#lib/ActivityCard.svelte';
	import CharmDisplay from '#lib/CharmDisplay.svelte';
	import ProfileHeader from '#lib/ProfileHeader.svelte';

	let { data } = $props();
	const { profile, isFriend, upcomingActivities, pastActivities } = $derived(data);
	const items = $derived(
		(profile?.bucketlist ?? [])
			.filter((item: { isPublic?: boolean; text: string }) => item.isPublic)
			.slice()
			.reverse()
	);
</script>

<div class="profile-page">
	<section class="profile-overview" aria-label="Profile overview">
		<ProfileHeader
			{profile}
			showStats={isFriend}
			count={items.length}
			charmCount={pastActivities.length + 1}
			friendCount={profile?.friends?.length ?? 0}
		>
			{#if isFriend}
				<form method="post" action="?/removeFriend">
					<input type="hidden" name="targetAccId" value={profile.accountId.$oid} />
					<button class="button is-danger">Remove Friend</button>
				</form>
			{:else}
				<form method="post" action="?/addFriend">
					<input type="hidden" name="targetAccId" value={profile.accountId.$oid} />
					<button class="button is-primary">Add Friend</button>
				</form>
			{/if}
		</ProfileHeader>
	</section>

	{#if isFriend}
		<section class="profile-section" aria-labelledby="upcoming-title">
			<div class="section-heading">
				<a href={resolve('/activities?filter=upcoming')}>
					<h2 id="upcoming-title">Upcoming Activities</h2>
				</a>
			</div>
			{#if upcomingActivities.length > 0}
				<div class="activity-grid">
					{#each upcomingActivities as activity}
						<ActivityCard {activity} />
					{/each}
				</div>
			{:else}
				<p class="empty-state">No upcoming shared activities.</p>
			{/if}
		</section>

		<section class="profile-section" aria-labelledby="shared-charms-title">
			<div class="section-heading">
				<h2 id="shared-charms-title">Shared Charms</h2>
				<span class="section-count">{pastActivities.length} collected together</span>
			</div>
			{#if pastActivities.length > 0}
				<CharmDisplay activities={pastActivities} />
			{:else}
				<p class="empty-state">Attend events with {profile.name} to collect charms together!</p>
			{/if}
		</section>

		<section class="bucketlist-section" aria-labelledby="bucketlist-title">
			<div class="section-heading">
				<h2 id="bucketlist-title">Bucket List</h2>
				<span class="section-count">{items.length} public {items.length === 1 ? 'item' : 'items'}</span>
			</div>

			{#if items.length === 0}
				<p class="empty-state">No public bucket list items yet.</p>
			{:else}
				<div class="bucketlist-grid">
					{#each items as item}
						<article class="card bucketlist-entry">
							<div class="card-content">
								<a
									class="item-title"
									href={`${resolve('/activities/create')}?${new URLSearchParams({ title: item.text })}`}
								>
									{item.text}
								</a>
							</div>
						</article>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>

<style>
	.profile-page {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.profile-overview,
	.profile-section,
	.bucketlist-section {
		min-width: 0;
	}

	.profile-section,
	.bucketlist-section {
		padding: 1rem;
		background: var(--charm-box);
		border: var(--charm-border);
		border-radius: 4px;
		box-shadow: var(--charm-shadow);
	}

	.section-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.75rem;
	}

	h2 {
		margin: 0;
		font-family: 'Bitcount Grid Double', monospace;
		font-size: 1.15rem;
		font-weight: 600;
		text-transform: capitalize;
	}

	.section-count {
		flex: none;
		padding: 0.05rem 0.5rem;
		border: 1px solid var(--charm-black);
		border-radius: 999px;
		background: var(--charm-lime);
		font-size: 0.7rem;
		font-weight: 700;
	}

	.activity-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.activity-grid :global(> .card) {
		min-width: min(20rem, 100%);
		flex: 1 1 20rem;
	}

	.profile-section :global(.charmDisplay) {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.bucketlist-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.75rem;
		grid-auto-rows: 6rem;
	}

	.bucketlist-entry {
		position: relative;
		display: flex;
		min-width: 0;
		height: 6rem;
		flex-direction: column;
	}

	.bucketlist-entry:nth-child(4n + 1) {
		--item-accent: var(--charm-blue);
	}

	.bucketlist-entry:nth-child(4n + 2) {
		--item-accent: var(--charm-yellow);
	}

	.bucketlist-entry:nth-child(4n + 3) {
		--item-accent: var(--charm-pink);
	}

	.bucketlist-entry:nth-child(4n) {
		--item-accent: var(--charm-lime);
	}

	.bucketlist-entry::before {
		position: absolute;
		top: 1px;
		right: 1px;
		left: 1px;
		height: 0.4rem;
		border: 1px solid var(--charm-black);
		background: var(--item-accent);
		content: '';
	}

	.bucketlist-entry .card-content {
		display: flex;
		min-height: 0;
		flex: 1;
		align-items: flex-start;
		overflow: hidden;
		padding: 0.75rem;
	}

	.item-title {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-family: 'Bitcount Grid Double', monospace;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.35;
		overflow-wrap: anywhere;
		color: var(--charm-black);
	}

	.empty-state {
		margin: 0;
		padding: 1rem;
		border: 1px dashed #b9aaba;
		border-radius: 4px;
		background: var(--charm-box);
	}

	@media (max-width: 900px) {
		.bucketlist-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 480px) {
		.bucketlist-grid {
			grid-template-columns: 1fr;
		}

		.section-heading {
			align-items: flex-start;
			flex-direction: column;
			gap: 0.35rem;
		}
	}
</style>
