<script lang='ts'>
    import {resolve} from '$app/paths';

    let props = $props();
    let friend = $derived(props.friend);
</script>

<div id='friendCard'>
    <div id='card'>
        <a href={resolve('/friends/[id]', {id: friend._id.$oid})}><h1>{friend.name}</h1></a>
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
