<script lang='ts'>
    import ProfilePic from '#lib/ProfilePic.svelte';
    import CharmDisplay from '#lib/CharmDisplay.svelte';
    import { resolve } from '$app/paths';
    import ActivityCard from '#lib/ActivityCard.svelte';
    
    let {data} = $props();
    let {profile, upcomingActivities, pastActivities} = $derived(data);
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

<form method='post' action='?/removeFriend'>
    <input class="input" type='hidden' name='targetAccId' value={profile.accountId.$oid}/>
    <button class="button is-danger">Remove Friend</button>
</form>

<style>
    #friendInfo {
        display: flex;
        flex-direction: column;
        gap: 1em;
        justify-content: center;
        flex-wrap: wrap;
    }
</style>
