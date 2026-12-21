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
    <CreateActivity friends={data.friends}/>
    <button class="button is-primary onboarding-skip" onclick={()=>{goto(resolve('/onboarding/friends'))}}>Skip</button>
</div>
