<script lang='ts'>
    import CreateActivity from "#lib/CreateActivity.svelte";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
</script>

<div id='create'>
    <CreateActivity/>
    <button onclick={()=>{goto(resolve('/onboarding/friends'))}}>Skip</button>
</div>
