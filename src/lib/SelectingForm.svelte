<script lang='ts'>
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";

    let props = $props();
    let list = $derived(props.list);
    let ishobby = $derived(props.ishobby);
</script>

<div>
    <p>Select from list of activities</p>
    <button onclick={()=>{goto(resolve('/onboarding/create'))}}>Save</button>
</div>