<script lang='ts'>
    import {resolve} from '$app/paths';
    import Charm from './Charm.svelte';

    let props = $props();
    let activity = $derived(props.activity);
</script>

<div class='activityCard'>
    <div class='card'>
        <a href={resolve('/activities/[id]', {id: activity._id.$oid})}><h1>{activity.title}</h1></a>
        {#if activity.date != null}
            <h3>{activity.date.$date}</h3>
        {/if}
        {#if activity.image == null}
            <p>{activity.description}</p>
        {/if}
        <Charm color={activity.charmColor} emoji={activity.charmEmoji}></Charm>
    </div>
</div>

<style>
    .activityCard {
        display: flex;
    }

    .card {
        min-height: var(--card-min-height, 200px);
		padding: var(--space-2);
		overflow: hidden;
		background: var(--color-box);
		border: var(--border);
    }
</style>
