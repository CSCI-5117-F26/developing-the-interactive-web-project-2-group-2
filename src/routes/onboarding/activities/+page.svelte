<script lang="ts">
	import OnboardingActivities from '#lib/OnboardingActivities.svelte';
	import SelectingForm from '#lib/SelectingForm.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let {data} = $props();
	let {activities} = $derived(data);
</script>

<section class="interests stack">
	{#if activities}
		<OnboardingActivities activities={activities}/> <!-- there aren't any activities rn so this should just look like the header + buttons -->
	{:else}
		<SelectingForm activities={activities} />
	{/if}
	<div>
		<button class="button is-primary" onclick={() => goto(resolve('/onboarding/create'))}>Skip</button>
	</div>
</section>