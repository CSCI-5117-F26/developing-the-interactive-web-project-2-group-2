<script lang='ts'>
    import ActivityCard from '#lib/ActivityCard.svelte';
    import FriendCard from '#lib/FriendCard.svelte';
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';
    import CharmDisplay from '#lib/CharmDisplay.svelte';

    let {data} = $props();
    let {upcomingActivities, newActivities, pastActivities, friends} = $derived(data);
</script>

<div id='dashboard'>
    <div id='pastCharms'>
        <div class="level">
            <div class="level-left">
                <h1 class="subtitle level-item">Your Charms</h1>
            </div>
            <div class="level-right">
                <button class="button level-item" onclick={()=>{goto(resolve('/activities'))}}>All Activities</button>
                <button class="button level-item" onclick={()=>{goto(resolve('/activities/create'))}}>Create New Event</button>
            </div>
        </div>
        {#if pastActivities.length != 0}
            <CharmDisplay activities={pastActivities}></CharmDisplay>
        {:else}
            <p>Attend events to collect charms!</p>
        {/if}
    </div>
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
            <div class="level">
                <a href={resolve('/activities?filter=upcoming')}><h1 class="subtitle">Upcoming Activities</h1></a>
            </div>
            {#if upcomingActivities.length != 0}
                <div class='preview'>
                    {#each upcomingActivities as activity}
                        <ActivityCard activity={activity}/>
                    {/each}
                </div>
            {:else}
                <p>No upcoming scheduled activities</p>
            {/if}
        </div>
        <div id='new'>
            <div class="level">
                <a href={resolve('/activities?filter=new')}><h1 class="subtitle">New Activities</h1></a>  
            </div>
            {#if newActivities.length != 0}
                <div class='preview'>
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
    .preview {
        display: flex;
        gap: 1em;
    }

    #friends {
        display: flex;
        gap: 1em;
    }

    p {
        margin-bottom: 2rem;
    }
    
</style>
