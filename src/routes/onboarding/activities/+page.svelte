<script lang="ts">
	import SelectingForm from '#lib/SelectingForm.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let {data} = $props();
	let {activities} = $derived(data);
</script>

<section class="interests stack">
	<OnboardingActivities activities={activities}/> <!-- there aren't any activities rn so this should just look like the header + buttons -->
	<div>
		<button class="button" onclick={() => goto(resolve('/onboarding/create'))}>Skip</button>
	</div>
</section>