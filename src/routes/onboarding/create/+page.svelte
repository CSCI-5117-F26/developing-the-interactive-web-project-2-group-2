<script lang='ts'>
    import CreateActivity from "#lib/CreateActivity.svelte";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
    import ArrowLeft from '@lucide/svelte/icons/arrow-left';

    let { data } = $props();
</script>

<div class='create stack'>
    <button class="button back-button" type="button" onclick={()=>{goto(resolve('/onboarding/activities'))}}>
        <ArrowLeft size={18} strokeWidth={2.5} />
        <span>Back</span>
    </button>
    <div class="create-actions">
        <CreateActivity friends={data.friends}/>
        <button class="button is-primary is-fullwidth" onclick={()=>{goto(resolve('/onboarding/friends'))}}>Skip</button>
    </div>
</div>

<style>
    .create-actions {
        width: 100%;
        max-width: 54rem;
        margin: 0 auto;
    }

    .create-actions > :global(.new-activity) {
        margin-bottom: 1.5rem;
    }
</style>
