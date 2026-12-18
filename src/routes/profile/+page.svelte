<script lang="ts">
	import ProfileForm from '#lib/ProfileForm.svelte';
    import {enhance} from "$app/forms";
    import { resolve } from "$app/paths";
    import CharmDisplay from '#lib/CharmDisplay.svelte';

	let { data } = $props();
	const profile = $derived(data.profile);
    const pastActivities = $derived(data.pastActivities);
	let addBucketlistText = $state("");
</script>

<div id='profile'>
    <div>
        <ProfileForm profile={profile}/>
    </div>

    <div>
        <h1 class="label">Bucketlist</h1>
        <form method='post' action='?/addBucketlist' use:enhance>
            <div id='bucketlistInput'>
                <input class="input" type='text' name='bucketlistInput' placeholder='Add New Bucketlist Item' bind:value={addBucketlistText}>
                <button class="button is-primary" type="submit">Add</button>
            </div>
        </form>
        {#if profile.bucketlist}
            {#if profile.bucketlist.length > 0}
                <ul>
                    <!-- slice() for shallow copy, reverse() to show recent elements higher -->
                    {#each profile.bucketlist.slice().reverse() as item}
                        <li>
                            <a href={resolve('/activities/create?title=[title]', {title: item})} class="button is-primary">{item}</a>
                            <form method='post' action='?/removeBucketlist' use:enhance>
                                <input class="input" type='hidden' name='bucketlistText' value={item}/>
                                <button class="button is-danger" type='submit'>Remove</button>
                            </form>
                        </li>
                    {/each}
                </ul>
            {:else}
                <p>No bucketlist items</p>
            {/if}
        {/if}
    </div>
</div>

<div id='pastCharms'>
    <h1 class="subtitle">Your Charms</h1>
    {#if pastActivities.length != 0}
        <CharmDisplay activities={pastActivities}></CharmDisplay>
    {:else}
        <p>Attend events to collect charms!</p>
    {/if}
</div>

<style>
    #profile {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        align-items: start;
    }

    #bucketlistInput {
        display: flex;
        gap: 0.5rem;
    }
</style>