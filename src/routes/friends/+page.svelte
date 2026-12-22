<script lang='ts'>
    import ProfilePic from '#lib/ProfilePic.svelte';
    import {resolve} from '$app/paths';

    let {data} = $props();
    let friends = $derived(data.friends ?? []);
    let search = $state('');
    let submittedSearch = $state('');
    let filteredFriends = $derived(friends.filter((friend: any) =>
        String(friend?.name ?? '').toLowerCase().includes(submittedSearch)
    ));

    function searchFriends(event: SubmitEvent) {
        event.preventDefault();
        submittedSearch = search.trim().toLowerCase();
    }
</script>

<div id='friends-page'>
    <header class="friends-toolbar">
        <div class="friends-title">
            <h1>Friends</h1>
            <span class="friends-count">{friends.length} {friends.length === 1 ? 'friend' : 'friends'}</span>
        </div>
        <div class="friends-controls">
            <form class="friend-search" role="search" onsubmit={searchFriends}>
                <input
                    class="input"
                    type="search"
                    placeholder="Search friends"
                    aria-label="Search friends"
                    bind:value={search}
                />
                <button class="button is-primary" type="submit">Search</button>
            </form>
            <a class="button is-primary add-friend-button" href={resolve('/friends/add')}>
                <span aria-hidden="true">+</span> Add Friends
            </a>
        </div>
    </header>

    {#if filteredFriends.length > 0}
        <div id='friendsList' role="list" aria-label="Friends">
            {#each filteredFriends as friend}
                {@const friendId = friend?.accountId?.$oid}
                <article class="friend-row" role="listitem">
                    <div class="friend-profile">
                        <ProfilePic
                            src={typeof friend?.image === 'string' ? friend.image : undefined}
                            size={40}
                        />
                        <div class="friend-info">
                            <a class="friend-name" href={resolve('/friends/[id]', {id: friendId})}>
                                {friend?.name ?? 'Unknown'}
                            </a>
                            <p>{friend?.bio || 'No bio provided.'}</p>
                        </div>
                    </div>
                    <div class="friend-actions">
                        <a class="button view-button" href={resolve('/friends/[id]', {id: friendId})}>View</a>
                    </div>
                </article>
            {/each}
        </div>
    {:else}
        <p class="empty-state">
            {submittedSearch ? 'No friends match your search.' : "You haven't added any friends yet."}
        </p>
    {/if}
</div>

<style>
    #friends-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .friends-toolbar,
    .friends-title,
    .friends-controls,
    .friend-search,
    .friend-profile,
    .friend-actions {
        display: flex;
        align-items: center;
    }

    .friends-toolbar {
        justify-content: space-between;
        gap: 1rem;
    }

    .friends-title {
        gap: 0.65rem;
        flex-shrink: 0;
    }

    .friends-title h1 {
        margin: 0;
        font-size: 1.75rem !important;
    }

    .friends-count {
        flex: none;
        padding: 0.1rem 0.55rem;
        border: 1px solid var(--charm-black);
        border-radius: 999px;
        background: var(--charm-yellow);
        font-size: 0.7rem;
        font-weight: 700;
        white-space: nowrap;
    }

    .friends-controls {
        justify-content: flex-end;
        gap: 0.5rem;
        min-width: 0;
    }

    .friend-search {
        width: min(19rem, 100%);
    }

    .friend-search .input {
        min-width: 0;
        height: 2.5rem;
        border-radius: 4px 0 0 4px !important;
    }

    .friend-search .button {
        height: 2.5rem;
        border-radius: 0 4px 4px 0 !important;
    }

    .add-friend-button {
        flex: none;
        white-space: nowrap;
    }

    #friendsList {
        overflow: hidden;
        background: var(--charm-box);
        border: var(--charm-border);
        border-radius: 4px;
        box-shadow: var(--charm-shadow);
    }

    .friend-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        min-height: 4.5rem;
        padding: 0.55rem 0.85rem;
    }

    .friend-row + .friend-row {
        border-top: 1px dashed #b9aaba;
    }

    .friend-profile {
        flex: 1;
        gap: 0.7rem;
        min-width: 0;
    }

    .friend-info {
        min-width: 0;
    }

    .friend-name {
        display: block;
        overflow: hidden;
        color: var(--charm-black);
        font-family: 'Bitcount Grid Double', monospace;
        font-size: 0.95rem;
        font-weight: 600;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .friend-info p {
        overflow: hidden;
        margin: 0.1rem 0 0;
        color: #614d75;
        font-size: 0.75rem;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .friend-actions {
        flex: none;
    }

    .view-button {
        min-width: 3.5rem;
        justify-content: center;
        padding: 0.2rem 0.6rem;
        background: var(--charm-box) !important;
    }

    .empty-state {
        margin: 0;
        padding: 1rem;
        background: var(--charm-box);
        border: var(--charm-border);
        border-radius: 4px;
        box-shadow: var(--charm-shadow);
    }

    @media (max-width: 760px) {
        .friends-toolbar {
            align-items: flex-start;
            flex-direction: column;
        }

        .friends-controls {
            width: 100%;
        }

        .friend-row {
            align-items: flex-start;
            flex-wrap: wrap;
        }

        .friend-actions {
            margin-left: 3.1rem;
            width: calc(100% - 3.1rem);
            justify-content: flex-end;
        }
    }

    @media (max-width: 440px) {
        .friends-controls {
            align-items: stretch;
            flex-direction: column;
        }

        .friend-search {
            width: 100%;
        }

        .add-friend-button {
            align-self: flex-end;
        }

    }
</style>
