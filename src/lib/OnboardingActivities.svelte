<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let props = $props();
	let list = $derived(props.activities ?? []);
	let ishobby = $derived(props.ishobby);
</script>

<div class="selecting stack">
	<p class="subtitle is-6 mb-4">Select from list of activities: </p>

	<div id="options"> 
		{#each list as item} 
			<label class="checkbox box option-card mb-0">
				<input type="checkbox" name="selected" value={item._id.$oid} />
				<span>{item.title}</span>
			</label>
		{/each}
	</div>

	<button class="button" onclick={() => goto(resolve('/onboarding/create'))}>Save</button>
</div>

<style>
	#options {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--med-gap) 2rem;
	}

	.option-card {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: var(--small-gap);
		/* background: var(--color-box); */
		border: var(--border);
	}

	.option input {
		width: auto;
	}

	@media (max-width: 700px) {
		.options {
			grid-template-columns: 1fr;
		}
	}
</style>