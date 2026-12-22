<script lang='ts'>
    import ActivityCard from '#lib/ActivityCard.svelte';
    import FriendCard from '#lib/FriendCard.svelte';
    import {resolve} from '$app/paths';
    import CharmCollection from '#lib/CharmCollection.svelte';

    let {data} = $props();
    let {upcomingActivities, newActivities, pastActivities, friends} = $derived(data);
</script>

<div id='dashboard'>

    <div class="buttons is-right">
        <a class="button is-primary" href={resolve('/activities/create')}>Create New Event</a>
    </div>

    <CharmCollection activities={pastActivities} />

    <div id='activities'>
        <div id='upcoming'>
            <div class="level activity-section-heading">
                <h1 class="subtitle mb-0">Upcoming Activities</h1>
                <a class="see-all" href={resolve('/activities?filter=upcoming')}>See all</a>
            </div>
            {#if upcomingActivities.length != 0}
                <div class="preview activity-strip" role="region" aria-label="Upcoming activities">
                    {#each upcomingActivities as activity}
                        <ActivityCard activity={activity}/>
                    {/each}
                </div>
            {:else}
                <p>No upcoming scheduled activities</p>
            {/if}
        </div>
        <section id='friends' aria-labelledby="friends-heading">
            <div id='friendsList'>
                <div class="friends-heading">
                    <h2 id="friends-heading">Your Friends</h2>
                    <a class="friend-count" href={resolve('/friends')}>
                        {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
                    </a>
                </div>
                <div class='friend-preview' role="list" aria-label="Your friends">
                    {#each friends as friend}
                        <FriendCard friend={friend} compact />
                    {/each}
                    <div class="add-friend-item" role="listitem">
                        <a class="add-friend-tile" href={resolve('/friends/add')} aria-label="Add friend">
                            <span class="add-friend-icon" aria-hidden="true">+</span>
                            <span>Add friend</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>
        <div id='new'>
            <div class="level activity-section-heading">
                <h1 class="subtitle mb-0">New Activities</h1>
                <a class="see-all" href={resolve('/activities?filter=new')}>See all</a>
            </div>
            {#if newActivities.length != 0}
                <div class="preview activity-strip" role="region" aria-label="New activities">
                    {#each newActivities as activity}
                        <ActivityCard activity={activity}/>
                    {/each}
                </div>
            {:else}
                <p>No new activities</p>
            {/if}
        </div>
    </div>
</div>

<style>
    #dashboard {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    #dashboard > .buttons {
        margin-bottom: 0;
    }

    #activities {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .preview {
        display: flex;
        gap: 1em;
    }

    .activity-section-heading {
        justify-content: space-between;
        margin-bottom: var(--med-gap);
    }

    .see-all {
        font-weight: 700;
        text-decoration: underline;
        text-underline-offset: 0.2em;
        white-space: nowrap;
        color: var(--charm-hot-pink);
    }

    .activity-strip {
        max-width: 100%;
        overflow-x: auto;
        padding: 0.25rem 0.75rem 1rem 0.25rem;
        scroll-snap-type: x mandatory;
        scrollbar-width: thin;
    }

    .activity-strip :global(.card) {
        flex: 0 0 20rem;
        scroll-snap-align: start;
    }

    #friendsList {
        width: 100%;
        padding: 0.75rem 1rem 0.5rem;
        background: var(--charm-box);
        border: var(--charm-border);
        border-radius: 4px;
        box-shadow: var(--charm-shadow);
    }

    .friends-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 0.5rem;
    }

    .friends-heading h2 {
        margin: 0;
        color: var(--charm-black);
        font-family: 'Bitcount Grid Double', monospace;
        font-size: 1rem;
        font-weight: 500;
    }

    .friend-count {
        flex-shrink: 0;
        padding: 0.1rem 0.55rem;
        color: var(--charm-black);
        background: var(--charm-yellow);
        border: 1px solid var(--charm-black);
        border-radius: 999px;
        font-size: 0.7rem;
        font-weight: 700;
    }

    .friend-preview {
        display: grid;
        grid-auto-columns: 4.5rem;
        grid-auto-flow: column;
        align-items: start;
        gap: 0.75rem;
        max-width: 100%;
        overflow-x: auto;
        padding: 0.25rem 0.25rem 0.5rem;
        scrollbar-width: thin;
    }

    .add-friend-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.2rem;
        color: var(--charm-black);
        font-size: 0.65rem;
        line-height: 1.2;
        text-align: center;
    }

    .add-friend-item {
        display: flex;
    }

    .add-friend-icon {
        display: grid;
        place-items: center;
        width: 2.75rem;
        height: 2.75rem;
        border: 1px dashed var(--charm-black);
        border-radius: 50%;
        font-size: 1.25rem;
    }

    .add-friend-tile:hover .add-friend-icon {
        color: var(--charm-hot-pink);
        border-color: var(--charm-hot-pink);
    }
    
</style>
