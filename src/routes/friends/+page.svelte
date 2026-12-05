<script lang='ts'>
    import FriendCard from "#lib/FriendCard.svelte";
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';

    let {data} = $props();
    let {friends} = $derived(data);

    let search = $state('');
    async function searchActivity() {

    }
</script>

<div id='friends'>
    <div id='buttons'>
        <button onclick={()=>{goto(resolve('/friends/add'))}}>Add</button>
        <div id='search'>
            <input type='text' name='search' placeholder="search" bind:value={search}>
            <button onclick={()=>{searchActivity()}}>Search</button>
        </div>
    </div>

    <div id='friendsList'>
        {#each friends as friend}
        <FriendCard friend={friend}/>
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
