<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let props = $props();
	let list = $derived(props.list ?? []);
	let ishobby = $derived(props.ishobby);
</script>

<div class="selecting stack">
	<p>Select from list of activities</p>

	<div class="options"> 
		{#each list as item} 
			<label class="option">
				<input type="checkbox" name="selected" value={item} />
				{item}
			</label>
		{/each}
	</div>

	<button onclick={() => goto(resolve('/onboarding/create'))}>Save</button>
</div>

<style>
	.options {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--med-gap) 2rem;
	}

	.option {
		flex-direction: row;
		align-items: center;
		padding: var(--small-gap);
		background: var(--color-box);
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