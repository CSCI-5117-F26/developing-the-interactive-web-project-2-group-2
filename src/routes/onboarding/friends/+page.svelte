<script lang='ts'>
    import AddFriends from "#lib/AddFriends.svelte";
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';
    import ArrowLeft from '@lucide/svelte/icons/arrow-left';

    let { form } = $props();
</script>

<div class="onboarding-friends-page stack">
    <button class="button back-button" type="button" onclick={() => goto(resolve('/onboarding/create'))}>
        <ArrowLeft size={18} strokeWidth={2.5} />
        <span>Back</span>
    </button>
    <div class="onboarding-friends stack">
        <AddFriends {form} />
        <button class="button is-fullwidth" onclick={() => goto(resolve('/dashboard'))}>Next</button>
        <button class="button is-primary onboarding-skip" onclick={() => goto(resolve('/dashboard'))}>Skip</button>
    </div>
</div>

<style>
    .onboarding-friends-page {
        width: 100%;
    }

    .onboarding-friends {
        width: 100%;
        max-width: 48rem;
        margin: 0 auto;
    }
</style>