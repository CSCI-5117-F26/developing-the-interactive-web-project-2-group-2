<script lang='ts'>
    import ActivityCard from "#lib/ActivityCard.svelte";
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';

    let {data} = $props();
    let {activities} = $derived(data);

    let query = $state('');
</script>

<div id='activities'>
    <div id='buttons'>
        <div>
            <button onclick={()=>{goto(resolve('/activities'))}}>All Activities</button>
            <button onclick={()=>{goto(resolve('/activities/create'))}}>Add</button>
        </div>
        <form method='GET' action='/activities'>
            <input type='text' name='query' placeholder="Search Activities" bind:value={query}>
            <button>Search</button>
        </form>
    </div>

    <div id='activitiesList'>
        {#each activities as activity}
        <ActivityCard activity={activity}/>
        {/each}
    </div>
</div>

<style>
    #buttons {
        display: flex;
        justify-content: space-between;
    }

    #activitiesList {
        display: flex;
        gap: 1em;
        flex-wrap: wrap;
    }
</style>
