<script lang='ts'>
    import SelectingForm from "#lib/SelectingForm.svelte";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
</script>

<div id='interests'>
    <SelectingForm/>
    <button onclick={()=>{goto(resolve('/onboarding/create'))}}>Skip</button>
</div>
