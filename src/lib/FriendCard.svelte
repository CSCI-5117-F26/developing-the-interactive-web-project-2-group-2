<script lang='ts'>
    import {resolve} from '$app/paths';
    import ProfilePic from '#lib/ProfilePic.svelte';

    let props = $props();
	let friend = $derived(props.friend);

	function extractId(val: unknown): string {
		if (!val) return '';
		if (typeof val === 'string') return val;
		if (typeof val === 'object' && '$oid' in val && typeof val.$oid === 'string') {
			return val.$oid;
		}
		return '';
	}

	let friendId = $derived(
		extractId(friend?.accountId) ||
		extractId(friend?.id) ||
		extractId(friend?._id)
	);
</script>

<div id='friendCard'>
    <div class="card" id='card'>
        <ProfilePic src={typeof friend?.image === 'string' ? friend.image : undefined} size={48} />
        {#if friendId}
            <a href={resolve('/friends/[id]', {id: friendId})}><h1>{friend.name}</h1></a>
        {:else}
            <h1>{friend?.name ?? 'Unknown'}</h1>
        {/if}
    </div>
</div>

<style>
    /* TODO: make cards bigger, same size, and center image */
    #friendCard {
        display: flex;
    }

    h1 {
        font-size: 1.5rem !important;
    }

    #card {
        background-color: var(--charm-box);
        padding: 1em;
    }

    a {
	color: var(--charm-hot-pink); 
    }

    a:hover {
        color: #ff2ea6;
    }
</style>
