<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let props = $props();
	let list = $derived(props.activities ?? []);
	let ishobby = $derived(props.ishobby);
</script>

<div class="selecting stack">
	<p class="subtitle">Select from list of activities: </p>

	<div id="options"> 
		{#each list as item} 
			<label class="checkbox box option-card">
				<input type="checkbox" name="selected" value={item._id.$oid} />
				<span>{item.title}</span>
			</label>
		{/each}
	</div>

	<button class="button" onclick={() => goto(resolve('/onboarding/create'))}>Save</button>
</div>

<style>
	#options {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--med-gap) 2rem;
		margin-bottom: var(--med-gap);
	}

	.option-card {
		display: flex;
		flex-direction: row;
		align-items: center;
		flex: 0 0 auto;
		width: fit-content;
		max-width: 100%;
		gap: 0.6rem;
		padding: var(--small-gap) 1rem;
		background: var(--charm-box);
		border: var(--charm-border);
	}

	.option-card input[type='checkbox'] {
		flex: 0 0 1em;
		width: 1em;
		height: 1em;
		margin: 0;
	}
</style>