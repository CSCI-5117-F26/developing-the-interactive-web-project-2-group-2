<script lang="ts">
	import OnboardingActivities from '#lib/OnboardingActivities.svelte';
	import SelectingForm from '#lib/SelectingForm.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';

	let {data} = $props();
	let {activities} = $derived(data);
</script>

<section class="interests stack">
	<button class="button back-button" type="button" onclick={() => goto(resolve('/onboarding/profile'))}>
		<ArrowLeft size={18} strokeWidth={2.5} />
		<span>Back</span>
	</button>

	{#if activities}
		<OnboardingActivities activities={activities}/> <!-- there aren't any activities rn so this should just look like the header + buttons -->
	{:else}
		<SelectingForm activities={activities} />
	{/if}

	<div class="skip">
		<button class="button is-primary onboarding-skip" onclick={() => goto(resolve('/onboarding/create'))}>Skip</button>
	</div>

</section>

<style>
	.skip {
		width: 100%;
	}
</style>
