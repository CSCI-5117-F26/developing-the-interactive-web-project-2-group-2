<script lang='ts'>
    import ActivityCard from "#lib/ActivityCard.svelte";
    import Search from '@lucide/svelte/icons/Search';
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';

    let {data} = $props();
    let { activities } = $derived(data);

    let query = $state('');
</script>

<div id='activities'>
    <div id='buttons'>
        <div>
            <button class="button" onclick={()=>{goto(resolve('/activities'))}}>All Activities</button>
            <button class="button is-primary" onclick={()=>{goto(resolve('/activities/create'))}}>Add</button>
        </div>
        <div id="search">
            <form method="GET" action="/activities">
                <div class="field has-addons">
                    <div class="control is-expanded">
                        <input
                            class="input"
                            type="search"
                            name="query"
                            placeholder="Search Activities"
                            bind:value={query}
                        />
                    </div>
                    <div class="control">
                        <button class="button is-primary" type="submit">Search <Search /></button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <div id='activitiesList'>
        {#each activities as activity}
        {@const creator = activity.participants.find(
            (participant) => participant.id.$oid === activity.creator.$oid
        )}
        <ActivityCard activity={activity} username={creator?.name ?? 'Unknown'}/>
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
