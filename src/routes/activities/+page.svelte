<script lang='ts'>
    import ActivityCard from "#lib/ActivityCard.svelte";
    import Search from '@lucide/svelte/icons/search';
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';
    import { page } from '$app/state';

    let {data} = $props();
    let { activities } = $derived(data);
    let filter = $derived(page.url.searchParams.get('filter'));
    let schedule = $derived(page.url.searchParams.get('schedule') ?? 'all');

    let query = $state(page.url.searchParams.get('query') ?? '');
</script>

<div id='activities'>
    <div id="activity-toolbar" class="card">
        <div class="level card-content">
            <div class="level-left">
                <div class="level-item buttons activity-filters" aria-label="Activity filters">
                    <button class="button" class:is-active={filter == null} onclick={()=>{goto(resolve('/activities'))}}>All</button>
                    <button class="button" class:is-active={filter === 'unscheduled'} onclick={() => goto(resolve('/activities?filter=unscheduled'))}>Unscheduled </button>
                    <button class="button" class:is-active={filter === 'upcoming'} onclick={()=>{goto(resolve('/activities?filter=upcoming'))}}>Upcoming</button>
                    <button class="button" class:is-active={filter === 'new'} onclick={()=>{goto(resolve('/activities?filter=new'))}}>New</button>
                </div>
            </div>

            <div class="level-right">
                <div class="level-item" id="search">
                    <form method="GET" action="/activities">
                        {#if filter}
                            <input type="hidden" name="filter" value={filter} />
                        {/if}
                        <div class="field has-addons">
                            <div class="control is-expanded">
                                <Search class="search-icon" aria-hidden="true" />
                                <input
                                    class="input"
                                    type="search"
                                    name="query"
                                    placeholder="Search all activities"
                                    bind:value={query}
                                />
                            </div>
                            <div class="control">
                                <button class="button is-primary" type="submit">Search</button>
                            </div>
                            <div class="control">
                                <div class="select">
                                    <select value={schedule}
                                        onchange={(event) => {
                                            const value = event.currentTarget.value;
                                            const params = new URLSearchParams(page.url.searchParams);

                                            params.delete('filter');
                                            params.set('schedule', value);
                                            goto(resolve(`/activities?${params.toString()}`));
                                        }}
                                    >
                                        <option value="all">My activities: All</option>
                                        <option value="scheduled">Scheduled</option>
                                        <option value="unscheduled">Unscheduled</option>
                                    </select>
                                </div>
                            </div>
                            
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <div class="buttons is-right activity-create">
        <a class="button is-primary" href={resolve('/activities/create')}>Create New Event</a>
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
    #activity-toolbar {
        width: 100%;
        margin-bottom: 1.5rem;
    }

    .activity-create {
        margin-bottom: 1.5rem;
    }

    .activity-filters {
        margin-bottom: 0;
    }

    .activity-filters button {
        min-height: 38px;
        border-radius: 999px !important;
    }

    .activity-filters button.is-active {
        background: var(--charm-yellow) !important;
    }

    #activity-toolbar .level-right {
        flex: 1;
    }

    #search {
        width: min(600px, 100%);
    }

    #search form {
        width: 100%;
    }

    #search .field {
        gap: var(--med-gap);
    }

    #search .control.is-expanded {
        position: relative;
    }

    #search .input {
        height: 40px;
        padding: 0.35rem 0.75rem 0.35rem 2rem;
        border-right: var(--charm-border) !important;
        border-radius: 4px !important;
        color: #74788a !important;
    }

    #search .button {
        height: 40px;
    }

    #search .input::placeholder {
        color: #74788a;
        opacity: 1;
    }

    :global(.search-icon) {
        position: absolute;
        z-index: 1;
        left: 0.7rem;
        top: 50%;
        width: 17px;
        height: 17px;
        transform: translateY(-50%);
        color: var(--charm-black);
        pointer-events: none;
    }

    @media (max-width: 800px) {
        #search {
            width: 100%;
        }
    }

    @media (max-width: 520px) {
        .activity-filters {
            flex-wrap: wrap;
        }
    }

    #activitiesList {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
    }

    #activitiesList :global(.card) {
        width: 100%;
        min-width: 0;
        max-width: none;
    }

    @media (max-width: 900px) {
        #activitiesList {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    @media (max-width: 600px) {
        #activitiesList {
            grid-template-columns: 1fr;
        }
    }
</style>
