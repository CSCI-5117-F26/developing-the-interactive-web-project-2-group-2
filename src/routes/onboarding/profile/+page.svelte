<script lang='ts'>
    import ProfileForm from "#lib/ProfileForm.svelte";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
    import { enhance } from "$app/forms";

    let { data } = $props();
	const profile = $derived(data.profile);
	let addBucketlistText = $state("");
</script>

<div id='onboarding'>
    <div>
        <ProfileForm {profile} />
    </div>
    <div>
        <h1 class="label">Bucketlist</h1>
        <p> Add items to your bucket list! </p>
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
                            <a href={resolve('/activities/create/[title]', {title: item})}>{item}</a>
                            <form method='post' action='?/removeBucketlist' use:enhance>
                                <input type='hidden' name='bucketlistText' value={item}/>
                                <button class="button" type='submit'>Remove</button>
                            </form>
                        </li>
                    {/each}
                </ul>
            {:else}
                <p>No bucketlist items</p>
            {/if}
        {/if}
    </div>

    <div class="skip">
        <button class="button is-primary onboarding-skip" onclick={()=>{goto(resolve('/onboarding/activities'))}}>Skip</button>
    </div>
    
</div>

<style>
    #onboarding {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        align-items: start;
    }

    #onboarding > .skip {
        grid-column: 1 / -1;
    }

    #bucketlistInput {
        display: flex;
        gap: 0.5rem;
    }

    p {
        margin-bottom: var(--med-gap);
    }
</style>