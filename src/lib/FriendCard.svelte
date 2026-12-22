<script lang='ts'>
    import {resolve} from '$app/paths';
    import ProfilePic from '#lib/ProfilePic.svelte';

    let props = $props();
	let friend = $derived(props.friend);
    let compact = $derived(props.compact === true);
    let friendName = $derived(String(friend?.name ?? 'Unknown'));
	let displayName = $derived.by(() => {
	    const characters = Array.from(friendName);
	    if (!compact || characters.length <= 10) return friendName;
	    return `${characters.slice(0, 9).join('').trimEnd()}…`;
	});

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

<div class='friend-card' class:friend-card-compact={compact} role={compact ? 'listitem' : undefined}>
    <div class="friend-card-content" class:card={!compact}>
        <ProfilePic src={typeof friend?.image === 'string' ? friend.image : undefined} size={48} />
        {#if friendId}
            <a
                class="friend-name"
                href={resolve('/friends/[id]', {id: friendId})}
                aria-label={compact ? friendName : undefined}
                title={compact ? friendName : undefined}
            >{displayName}</a>
        {:else}
            <span class="friend-name" title={compact ? friendName : undefined}>{displayName}</span>
        {/if}
    </div>
</div>

<style>
    .friend-card {
        display: flex;
        flex: 0 1 12rem;
        min-width: 0;
    }

    .friend-card-content {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        width: 100%;
        min-height: 10rem;
        padding: 1rem;
        text-align: center;
    }

    .friend-name {
        margin: 0;
        color: var(--charm-hot-pink);
        font-size: 1rem !important;
        font-weight: 700;
        line-height: 1.35;
    }

    .friend-card-compact {
        flex: 0 0 4.5rem;
    }

    .friend-card-compact .friend-card-content {
        min-height: 0;
        gap: 0.2rem;
        padding: 0;
    }

    .friend-card-compact .friend-name {
        max-width: 4.5rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--charm-black);
        font-family: var(--bulma-body-family);
        font-size: 0.65rem !important;
        font-weight: 400;
        line-height: 1.2;
    }

    a {
        color: var(--charm-hot-pink);
    }

    a:hover {
        color: #ff2ea6;
        text-decoration: underline;
        text-underline-offset: 0.15em;
    }
</style>
