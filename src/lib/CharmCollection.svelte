<script lang="ts">
	import Charm from './Charm.svelte';
	import { DEFAULT_CHARM_COLOR, DEFAULT_CHARM_EMOJI } from './EditableCharm.svelte';
	import CharmDisplay from './CharmDisplay.svelte';
	import { resolve } from '$app/paths';

	let { activities } = $props();
	let collectedCount = $derived(activities.length + 1);
</script>

<section class="charm-collection" aria-labelledby="charm-collection-title">
	<div class="collection-heading">
		<h2 id="charm-collection-title">Your Charms</h2>
		<span class="collection-count">{collectedCount} collected</span>
	</div>

	<div class="collection-content">
		<div class="charm-list" aria-label={`${collectedCount} collected charms`}>
			<span title="Starter charm">
				<Charm color={DEFAULT_CHARM_COLOR} emoji={DEFAULT_CHARM_EMOJI} size={3} />
			</span>
			<CharmDisplay {activities} />
			<a class="add-charm" href={resolve('/activities')} aria-label="Find activities to earn charms" title="Find activities to earn charms">
				+
			</a>
		</div>
		<p>Every event you attend adds a charm to your collection.</p>
	</div>
</section>

<style>
	.charm-collection {
		background: var(--charm-box);
		border: var(--charm-border);
		border-radius: 4px;
		box-shadow: var(--charm-shadow);
		padding: 1rem;
	}

	.collection-heading {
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
	}

	.collection-count {
		flex: none;
		padding: 0.05rem 0.5rem;
		border: 1px solid var(--charm-black);
		border-radius: 999px;
		background: var(--charm-lime);
		font-size: 0.7rem;
		font-weight: 700;
	}

	.collection-content {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.charm-list {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.charm-list :global(.charmDisplay) {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.add-charm {
		display: inline-flex;
		width: 3rem;
		height: 3rem;
		flex: none;
		align-items: center;
		justify-content: center;
		border: 1.5px dashed var(--charm-black);
		border-radius: 50%;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1;
	}

	.add-charm:hover {
		background: var(--charm-lime);
	}

	p {
		margin: 0;
		color: #614d75;
		font-size: 0.75rem;
	}

	@media (max-width: 600px) {
		.collection-content {
			align-items: flex-start;
			flex-direction: column;
			gap: 0.5rem;
		}
	}
</style>
