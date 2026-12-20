<script lang='ts'>
    import { enhance } from "$app/forms";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";

    let props = $props();
    let activities = $derived(props.activities);
</script>

<div>
    <p>Choose some activities</p>
    <form method='POST' action='?/addActivities' use:enhance>
        {#each activities as activity}
        <div class='input'>
            <div class='container'>
                <input class="input" type='checkbox' name='checkboxes' value={activity._id.$oid}/>
                <div class='activity'>
                    <h1>{activity.title}</h1>
                    {#if activity.date != null}
                        <p>{activity.date.$date}</p>
                    {/if}
                    {#if activity.location != ''}
                        <p>{activity.location}</p>
                    {/if}
                </div>
            </div>
        </div>
        {/each}
        <button class="button" onclick={()=>{goto(resolve('/onboarding/create'))}}>Save</button>
    </form>
</div>

<style>
    .activity {
        background-color: var(--charm-box);
    }

    .input, .container  {
        display: flex;
        padding: 0.5em;
    }

    .checkboxes {
        max-width: 1em;
    }
</style>
