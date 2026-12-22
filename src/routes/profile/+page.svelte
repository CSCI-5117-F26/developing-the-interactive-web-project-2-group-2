<script lang="ts">
	import ProfileHeader from '#lib/ProfileHeader.svelte';
	import ProfileForm from '#lib/ProfileForm.svelte';
    import {enhance} from "$app/forms";
    import { resolve } from "$app/paths";
    import CharmCollection from '#lib/CharmCollection.svelte';

	let { data, form } = $props();
	const profile = $derived(data.profile);
    const pastActivities = $derived(data.pastActivities);
	let addBucketlistText = $state("");
	const items = $derived((profile?.bucketlist ?? []).slice().reverse());
	let showEdit = $state(false);
	let gridView = $state(true);
    let newItem = $state('');
</script>

<div class="profile-page">
	<section class="profile-overview" aria-label="Profile overview">
		<ProfileHeader
			{profile}
			count={items.length}
			charmCount={pastActivities.length + 1}
			friendCount={profile?.friends?.length ?? 0}
		>
			<button
				class="button is-small"
				aria-label="Edit profile"
				aria-expanded={showEdit}
				onclick={() => (showEdit = !showEdit)}
			>
				{showEdit ? 'Close' : 'Edit profile'}
			</button>
		</ProfileHeader>

		{#if showEdit}
			<div class="edit-form">
				{#if showEdit}
					<ProfileForm
						{profile}
						{form}
						onSaved={() => showEdit = false}
					/>
				{:else}
					<button onclick={() => showEdit = true}>
						Edit Profile
					</button>
				{/if}
			</div>
		{/if}
	</section>

	<CharmCollection activities={pastActivities} />

	<section class="bucketlist-section" aria-labelledby="bucketlist-title">
		<div class="level bucketlist-toolbar">
			<div class="level-left">
				<h2 id="bucketlist-title">Bucket List</h2>
			</div>
			<div class="level-right bucketlist-actions">
				<div class="level-item view-toggle" aria-label="Bucket list layout">
					<button
						class:active={gridView}
						aria-pressed={gridView}
						onclick={() => (gridView = true)}
					>
						Grid
					</button>
					<button
						class:active={!gridView}
						aria-pressed={!gridView}
						onclick={() => (gridView = false)}
					>
						List
					</button>
				</div>

				<a
					class="button is-primary create-activity level-item"
					href={resolve('/activities/create')}
					aria-label="Add activity"
				>
					+ Add Activity
				</a>

				<form class="add-item-form level-item" method="post" action="?/addBucketlist" use:enhance>
					<input
						class="input"
						type="text"
						name="bucketlistInput"
						placeholder="Add a bucket list item"
						aria-label="Add a bucket list item"
						bind:value={newItem}
					/>
					<button class="button is-primary add-item-button" aria-label="Add bucket list item">
						+
					</button>
				</form>
			</div>
		</div>

		{#if items.length === 0}
			<p class="empty-state">No bucket list items yet.</p>
		{:else}
			<div class:bucketlist-grid={gridView} class:bucketlist-list={!gridView}>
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
						<footer class="card-footer">
							<form
								class="card-footer-item"
								method="post"
								action="?/removeBucketlist"
								use:enhance
							>
								<input type="hidden" name="bucketlistText" value={item.text} />
								<button class="remove-button">Remove</button>
							</form>
						</footer>
					</article>
				{/each}
			</div>
		{/if}
	</section>
</div>

<style>
	.profile-page {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.edit-form {
		margin-top: 1rem;
		padding-top: 1rem;
		border-top: 1px dashed #b9aaba;
	}

	.bucketlist-toolbar {
		margin-bottom: 0.75rem;
	}

	.bucketlist-toolbar .level-left {
		gap: 0.5rem;
	}

	h2 {
		margin: 0;
		font-family: 'Bitcount Grid Double', monospace;
		font-size: 1.15rem;
		font-weight: 600;
		text-transform: capitalize;
	}

	.bucketlist-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.view-toggle,
	.create-activity,
	.add-item-form {
		height: 2.75rem;
	}

	.bucketlist-actions .level-item:not(:last-child) {
		margin-right: 0;
	}

	.view-toggle {
		display: flex;
	}

	.view-toggle button {
		height: 100%;
		padding: 0.25rem 0.7rem;
	}

	.view-toggle button + button {
		margin-left: -2px;
	}

	.view-toggle button.active {
		background: var(--charm-hot-pink) !important;
		color: white;
	}

	.add-item-form {
		display: flex;
		width: min(22rem, 34vw);
	}

	.bucketlist-actions .add-item-form {
		flex: 1 1 18rem;
	}

	.add-item-form .input {
		height: 100%;
		min-width: 0;
		border-radius: 4px 0 0 4px !important;
	}

	.add-item-button {
		height: 100%;
		min-width: 2.5rem;
		border-radius: 0 4px 4px 0 !important;
	}

	.create-activity {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0 1rem;
		font-size: 1rem;
		font-weight: 700;
		white-space: nowrap;
	}

	.bucketlist-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.75rem;
		grid-auto-rows: 6rem;
	}

	.bucketlist-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.bucketlist-entry {
		display: flex;
		flex-direction: column;
		min-width: 0;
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

	.bucketlist-grid .bucketlist-entry {
		position: relative;
		height: 6rem;
	}

	.bucketlist-grid .bucketlist-entry::before {
		position: absolute;
		top: 1px;
		right: 1px;
		left: 1px;
		height: 0.4rem;
		border: 1px solid var(--charm-black);
		background: var(--item-accent);
		content: '';
	}

	.bucketlist-grid .bucketlist-entry .card-content {
		display: flex;
		min-height: 0;
		flex: 1;
		align-items: flex-start;
		overflow: hidden;
		padding: 0.75rem;
	}

	.item-title {
		font-family: 'Bitcount Grid Double', monospace;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.35;
		overflow-wrap: anywhere;
		color: var(--charm-black);
	}

	.bucketlist-grid .item-title {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
	}

	.bucketlist-entry .card-footer {
		display: flex;
		min-height: 1.75rem;
		flex: none;
		align-items: center;
		justify-content: flex-end;
		border-top: 1px dashed #b9aaba;
	}

	.bucketlist-entry .card-footer-item {
		justify-content: space-between;
		flex: 0 0 auto;
		border: 0 !important;
		padding: 0.35rem 0.5rem;
	}

	.remove-button {
		padding: 0 !important;
		border: 0 !important;
		border-radius: 0 !important;
		background: transparent !important;
		box-shadow: none !important;
		color: var(--charm-black) !important;
		font-size: 0.7rem;
		font-weight: 400 !important;
		text-decoration: underline;
	}

	.bucketlist-list .bucketlist-entry {
		position: relative;
		flex-direction: row;
		align-items: center;
		min-height: 2.45rem;
		margin-bottom: 0 !important;
		border: var(--charm-border) !important;
		border-radius: 4px !important;
		box-shadow: var(--charm-shadow) !important;
	}

	.bucketlist-list .bucketlist-entry::before {
		position: absolute;
		top: 1px;
		bottom: 1px;
		left: 1px;
		width: 0.35rem;
		border: 1px solid var(--charm-black);
		background: var(--item-accent);
		content: '';
	}

	.bucketlist-list .bucketlist-entry .card-content {
		display: flex;
		min-height: 0;
		flex: 1;
		align-items: center;
		overflow: hidden;
		padding: 0.45rem 0.75rem;
	}

	.bucketlist-list .item-title {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.bucketlist-list .bucketlist-entry .card-footer {
		min-height: 0;
		border: 0;
	}

	.bucketlist-list .bucketlist-entry .card-footer-item {
		padding: 0.3rem 0.5rem;
	}

	.empty-state {
		padding: 1rem;
		background: var(--charm-box);
		border: var(--charm-border);
		border-radius: 4px;
		box-shadow: var(--charm-shadow);
	}

	@media (max-width: 900px) {
		.bucketlist-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.bucketlist-actions {
			width: 100%;
			flex-wrap: wrap;
		}

		.add-item-form {
			width: auto;
		}
	}

	@media (max-width: 480px) {
		.bucketlist-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
