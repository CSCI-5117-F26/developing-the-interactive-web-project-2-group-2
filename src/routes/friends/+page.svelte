<script lang='ts'>
    import FriendCard from "#lib/FriendCard.svelte";
    import { goto } from '$app/navigation';
    import {resolve} from '$app/paths';

    let {data} = $props();
    let {friends} = $derived(data);

    let search = $state('');

    async function searchFriend() {
        const query = search.trim().toLowerCase();
        const list = friends ?? [];

        if (!query) {
            friends = list;
            return;
        }

        friends = list.filter((friend: any) =>
            String(friend?.name ?? '').toLowerCase().includes(query)
        );
    }
</script>

<div id='friends'>
    <div class="buttons" id='buttons'>
        <!-- TODO: make the added friends change appear on this page -->
        <button class="button" onclick={()=>{goto(resolve('/friends/add'))}}>Add Friends</button>
        <div id='search'>
            <div class="field has-addons">
                <div class="control is-expanded">
                    <!-- TODO: add search icon -->
                    <input class="input" type="search" placeholder="Search..." bind:value={search}
                    onkeydown={(e) => { if (e.key === 'Enter') searchFriend(); }}>
                </div>
                <div class="control">
                    <button class="button is-primary" type="submit" onclick={()=>{searchFriend()}}>Search</button>
                </div>
              </div>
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

    #friendsList {
        display: flex;
        gap: 1em;
        flex-wrap: wrap;
    }
</style>
