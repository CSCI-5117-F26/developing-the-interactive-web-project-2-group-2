<script lang='ts'>
    import {enhance} from "$app/forms";
    // The type is just to make typescript happy since it doesn't know this component has a form in it
    let {form}: { form?: Record<string, any> | null } = $props();
    let search = $state('');
</script>

<h1>Add New Friend</h1>
<form method='post' action='?/search' use:enhance>
    <div id='search'>
        <input type='text' name='search' placeholder='search' bind:value={search}>
        <button type="submit">Search</button>
    </div>
</form>

{#if form?.results}
    {#if form.results.length > 0}
        <ul>
            {#each form.results as profile}
                <li>
                    <p>{profile.name}</p>
                    <form method='post' action='?/addFriend' use:enhance>
                        <input type='hidden' name='targetAccId' value={profile.accountId.$oid}/>
                        <button type='submit'>Add</button>
                    </form>
                </li>
            {/each}
        </ul>
    {:else}
        <p>No profiles found</p>
    {/if}
{/if}
