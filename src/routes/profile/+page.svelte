<script lang="ts">
	import ProfileForm from '#lib/ProfileForm.svelte';
    import {enhance} from "$app/forms";
    import { resolve } from "$app/paths";

	let { data } = $props();
	const profile = $derived(data.profile);
	let addBucketlistText = $state("");
</script>

<ProfileForm profile={profile}/>


<h1>Bucketlist</h1>
<form method='post' action='?/addBucketlist' use:enhance>
    <div id='bucketlistInput'>
        <input type='text' name='bucketlistInput' placeholder='Add New Bucketlist Item' bind:value={addBucketlistText}>
        <button type="submit">Add</button>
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
                        <button type='submit'>Remove</button>
                    </form>
                </li>
            {/each}
        </ul>
    {:else}
        <p>No bucketlist items</p>
    {/if}
{/if}
