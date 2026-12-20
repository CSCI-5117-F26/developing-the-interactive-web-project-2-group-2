<script lang='ts'>
    import ProfilePic from '#lib/ProfilePic.svelte';
    import CharmDisplay from '#lib/CharmDisplay.svelte';
    import { resolve } from '$app/paths';
    import ActivityCard from '#lib/ActivityCard.svelte';
    
    let {data} = $props();
    let {profile, isFriend, upcomingActivities, pastActivities} = $derived(data);
    const items = $derived((profile?.bucketlist ?? []).filter((item) => item.isPublic).slice().reverse());

</script>
<div id='friendInfo'>
    <ProfilePic
        src={typeof profile?.image === 'string' ? profile.image : undefined}
        size={96}
    />
    <div>
        <h1>{profile.name}</h1>
        <p>Bio: {profile.bio}</p>
    </div>
</div>

{#if isFriend}

    <div id='upcoming'>
        <a href={resolve('/activities?filter=upcoming')}><h1 class="subtitle">Upcoming Activities</h1></a>
        {#if upcomingActivities.length != 0}
            <div class='preview'>
                {#each upcomingActivities as activity}
                    <ActivityCard activity={activity}/>
                {/each}
            </div>
        {:else}
            <p>No upcoming shared activities</p>
        {/if}
    </div>

    <div id='pastCharms'>
        <h1 class="subtitle">Shared Charms</h1>
        {#if pastActivities.length != 0}
            <CharmDisplay activities={pastActivities}></CharmDisplay>
        {:else}
            <p>Attend events with {profile.name} to collect charms together!</p>
        {/if}
    </div>

    {#if items.length == 0}
            <p>No bucketlist items</p>
        {:else}
            
            {#each items as item}
                <div class="cell">
                    <div class="card bucketlist-entry">
                        <div class="card-content">
                            <a
                                class="title is-4"
                                href={`${resolve('/activities/create')}?${new URLSearchParams({ title: item.text })}`}
                            >
                                {item.text}
                            </a>
                        </div>
                    </div>
                </div>
            {/each}
        {/if}

    <form method='post' action='?/removeFriend'>
        <input class="input" type='hidden' name='targetAccId' value={profile.accountId.$oid}/>
        <button class="button is-danger">Remove Friend</button>
    </form>
{:else}
    <form method='post' action='?/addFriend'>
        <input class="input" type='hidden' name='targetAccId' value={profile.accountId.$oid}/>
        <button class="button is-primary">Add Friend</button>
    </form>
{/if}

<style>
    #friendInfo {
        display: flex;
        flex-direction: column;
        gap: 1em;
        justify-content: center;
        flex-wrap: wrap;
    }
</style>
