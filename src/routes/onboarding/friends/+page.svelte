<script lang='ts'>
    import AddFriends from "#lib/AddFriends.svelte";
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';

    let { form } = $props();
</script>

<div class="onboarding-friends stack">
    <AddFriends {form} />
    <button class="button is-fullwidth" onclick={() => goto(resolve('/dashboard'))}>Next</button>
    <button class="button is-primary onboarding-skip" onclick={() => goto(resolve('/dashboard'))}>Skip</button>
</div>

<style>
    .onboarding-friends {
        width: 100%;
        max-width: 48rem;
        margin: 0 auto;
    }
</style>