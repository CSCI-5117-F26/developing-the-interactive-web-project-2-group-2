<script lang='ts'>
    import ActivityCard from "#lib/ActivityCard.svelte";
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';
    import { page } from '$app/state';

    let {data} = $props();
    let { activities } = $derived(data);
    let filter = $derived(page.url.searchParams.get('filter'));

    let query = $state(page.url.searchParams.get('query') ?? '');
</script>

<div id='activities'>
    <div id="activity-toolbar" class="card">
        <div class="level card-content">
            <div class="level-left">
                <div class="level-item buttons activity-filters" aria-label="Activity filters">
                    <button class="button" class:is-active={filter == null} onclick={()=>{goto(resolve('/activities'))}}>All</button>
                    <button class="button" class:is-active={filter === 'upcoming'} onclick={()=>{goto(resolve('/activities?filter=upcoming'))}}>Upcoming</button>
                    <button class="button" class:is-active={filter === 'new'} onclick={()=>{goto(resolve('/activities?filter=new'))}}>New</button>
                </div>
            </div>

            <div class="level-right">
                <div class="level-item" id="search">
                    <form method="GET" action="/activities">
                        <div class="field has-addons">
                            <div class="control is-expanded">
                                <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true">
                                    <circle cx="10.5" cy="10.5" r="5.5"></circle>
                                    <path d="M15 15l4 4"></path>
                                </svg>
                                <input
                                    class="input"
                                    type="search"
                                    name="query"
                                    placeholder="Search activities"
                                    bind:value={query}
                                />
                            </div>
                            <div class="control">
                                <button class="button is-primary" type="submit">Search</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <div class="activity-create">
        <a class="button is-primary" href={resolve('/activities/create')}>+ Add Activity</a>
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
        margin-bottom: 0;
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
        width: min(420px, 100%);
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

    .activity-create {
        display: flex;
        justify-content: flex-end;
        margin: 1.5rem 0;
    }

    #search .input::placeholder {
        color: #74788a;
        opacity: 1;
    }

    .search-icon {
        position: absolute;
        z-index: 1;
        left: 0.7rem;
        top: 50%;
        width: 17px;
        height: 17px;
        transform: translateY(-50%);
        fill: none;
        stroke: var(--charm-black);
        stroke-width: 1.8;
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
