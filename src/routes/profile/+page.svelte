<script lang="ts">
	import ProfileForm from '#lib/ProfileForm.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
</script>

<section class="onboarding stack">
	<ProfileForm />
	<div>
		<button onclick={() => goto(resolve('/onboarding/activities'))}>Skip</button>
	</div>
</section>