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

    <div id='friends'>
        <div id='friendsList'>
            <div class="level">
                <a href={resolve('/friends')}><h1 class="subtitle">Your Friends</h1></a>
            </div>
            {#if friends.length != 0}
                <div class='preview'>
                    {#each friends as friend}
                        <FriendCard friend={friend}/>
                    {/each}
                </div>
            {:else}
                <p>No friends added yet!</p>
            {/if}
        </div>
    </div>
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

    #friends {
        display: flex;
        gap: 1em;
    }

    p {
        margin-bottom: 2rem;
    }
    
</style>
