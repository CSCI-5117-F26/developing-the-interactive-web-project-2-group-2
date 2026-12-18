<script lang="ts">
    import Charm from "./Charm.svelte";

	let { activities } = $props();
</script>

<div class=charmDisplay>
    {#each activities as activity}
        <Charm color={activity.charmColor} emoji={activity.charmEmoji} size=3></Charm> 
    {/each}
</div>