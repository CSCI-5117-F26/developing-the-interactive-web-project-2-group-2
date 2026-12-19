<script lang="ts">
    import Charm from "./Charm.svelte";
    import { resolve } from "$app/paths";
	let { activities } = $props();
</script>

<div class=charmDisplay>
    {#each activities as activity}
        <a href={resolve('/activities/[id]', {id: activity._id.$oid})}>
            <Charm color={activity.charmColor} emoji={activity.charmEmoji} size=3></Charm> 
        </a>
    {/each}
</div>