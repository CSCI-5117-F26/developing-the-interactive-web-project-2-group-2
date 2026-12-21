<script lang='ts'>
    import CreateActivity from "#lib/CreateActivity.svelte";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";

    let { data } = $props();
</script>

<div class='create stack'>
    <CreateActivity friends={data.friends}/>
    <button class="button is-primary onboarding-skip" onclick={()=>{goto(resolve('/onboarding/friends'))}}>Skip</button>
</div>
