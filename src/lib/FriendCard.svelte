<script lang='ts'>
    import {resolve} from '$app/paths';

    let props = $props();
    let friend = $derived(props.friend);
    // needed error checking for if the participant doesnt have a profile (testing only)
    let friendId = $derived(
        friend?.id?.$oid ||
        (typeof friend?.id === 'string' ? friend.id : '') ||
        (friend?.accountId?.$oid ??
        '')
    );
</script>

<div id='friendCard'>
    <div id='card'>
        {#if friendId}
            <a href={resolve('/friends/[id]', {id: friendId})}><h1>{friend.name}</h1></a>
        {:else}
            <h1>{friend?.name ?? 'Unknown'}</h1>
        {/if}
    </div>
</div>

<style>
    #friendCard {
        display: flex;
    }

    #card {
        background-color: lightgray;
        padding: 1em;
    }
</style>
