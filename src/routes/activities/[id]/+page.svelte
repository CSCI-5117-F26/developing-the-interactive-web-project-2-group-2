<script lang='ts'>
    import FriendCard from '#lib/FriendCard.svelte';
    import { enhance } from '$app/forms';
    import { goto, refreshAll } from '$app/navigation';
    import {resolve} from '$app/paths';

    let {data} = $props();
    let {activity, userId} = $derived(data);
    let availableFriends = $derived(data.availableFriends ?? []);

    let editFlag = $state(false);
    let dateString = $state('');
    if (activity.date != null) {
        dateString = String(activity.date.$date).slice(0, 10);
    }
    let participantsList = $state<{ id: string; name: string }[]>([]);
    let selectedFriendId = $state('');
    let requestSent = $state(false);

    function openEdit() {
        dateString = activity?.date?.$date ? String(activity.date.$date).slice(0, 10) : '';
        participantsList = (activity.participants ?? []).map((p: any) => ({
            id: typeof p.id === 'string' ? p.id : p.id.$oid,
            name: p.name
        }));
        selectedFriendId = '';
        editFlag = true;
    }

    function addFriend() {
        if (selectedFriendId == '') return;
        const alreadyInList = participantsList.some((p) => p.id == selectedFriendId);
        if (alreadyInList) return;

        const friend = (availableFriends ?? []).find((f: any) => f.accountId.$oid == selectedFriendId);
        if (friend) {
            participantsList = [...participantsList, { id: friend.accountId.$oid, name: friend.name }];
            selectedFriendId = '';
        }
    }

    function removeFriend(id: string) {
        participantsList = participantsList.filter((p) => p.id != id);
    }

    // helper function to serach participants list for specific user
    function searchParticipantsList(userId: string) {
        for (const participant of participantsList) {
            if (participant.id == userId) {
                return true;
            }
        }
        return false;
    }

    async function deleteActivity() {
        const url = '/api/activity';
        const res = await fetch(url, {
            method: 'delete',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({id: activity._id.$oid})
        });

        if (res.ok) {
            await refreshAll();
            goto(resolve('/activities'));
        }
    }

    async function update() {
        return async ({ result, update }) => {
            await update();               // applies redirect / invalidates load data
            if (result.type === 'redirect' || result.type === 'success') {
                editFlag = false;
            }
        };
    }

    async function join() {
        const url = '/api/notifications/join';
        const res = await fetch(url, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                activityId: activity._id.$oid,
                notify: activity.creator.$oid
            })
        });

        if (res.ok) {
            requestSent = true;
        }
    }
</script>

<div id='activityPage'>
    <div id='topRowButtons'>
        <button onclick={()=>{goto(resolve('/activities'))}}>All Activities</button>
        <div id='editDeleteButton'>
            {#if userId == activity.creator.$oid}
                {#if editFlag == false}
                    <button onclick={()=>{editFlag = true}}>Edit</button>
                    <button onclick={deleteActivity}>Delete</button>
                {:else}
                    <button onclick={()=>{editFlag = false}}>Cancel</button>
                {/if}
            {/if}
        </div>
    </div>
    <div id='activityInfo'>
        {#if editFlag == false}
        <div>
            <p>Image here</p>
            <!-- TODO: add image here -->
            {#if activity.scheduled == false}
                {#if userId == activity.creator.$oid}
                <form method='POST' action='?/scheduled' use:enhance>
                    <input type="hidden" name='id' value={activity._id.$oid}>
                    <button>Schedule!</button>
                </form>
                {:else if !searchParticipantsList(String(userId)) && !requestSent}
                <button onclick={join}>Ask to Join!</button>
                <!-- <form method='POST' action='?/join' use:enhance>
                    <input type="hidden" name='id' value={activity._id.$oid}>
                    <button>Ask to Join!</button>
                </form> -->
                {/if}
            {/if}
        </div>
        <div>
            <h1>{activity.title}</h1>
            <div id='friendsList'>
                {#if activity.participants?.length}
                    {#each activity.participants as participant}
                        <FriendCard friend={participant}/>
                    {/each}
                {:else}
                    <p>No current participants</p>
                {/if}
            </div>
            <div id='details'>
                <!-- TODO: CSS change to pill buttons -->
                {#if activity.date != null}
                <p>{activity.date.$date}</p>
                {/if}
                <p>{activity.location}</p>
                <p>{activity.size}</p>
            </div>
            <p>{activity.description}</p>
        </div>
        {:else}
        <form method='POST' action="?/edit" enctype="multipart/form-data" use:enhance={update}>
            <input type='hidden' name='editFlag' bind:value={editFlag}/>
            <div>
                <label>Image Upload <input type="file" name='image'/></label>
            </div>
            <div>
                <h1><label>Title <input type="text" name='title' bind:value={activity.title}/></label></h1>
                <div id='friendsList'>
                    <label>
                        Participants
                        <select bind:value={selectedFriendId}>
                            <option value="">Add a friend</option>
                            {#each availableFriends ?? [] as friend}
                                <option value={friend.accountId.$oid}>{friend.name}</option>
                            {/each}
                        </select>
                    </label>
                    <button type="button" onclick={addFriend}>Add</button>

                    <ul>
                        {#each participantsList as participant}
                            <li>
                                {participant.name}
                                <button type="button" onclick={() => removeFriend(participant.id)}>Remove</button>
                            </li>
                        {/each}
                    </ul>
                </div>
                <div id='details'>
                    <label>Date <input type="date" name='date' bind:value={dateString}/></label>
                    <label>Location <input type="text" name='location' bind:value={activity.location}/></label>
                    <label>Size <input type="number" name='size' bind:value={activity.size}></label>
                </div>
                <label>Description <textarea name='description'>{activity.description}</textarea></label>
                <button>Save</button>
            </div>
        </form>
        {/if}
    </div>
</div>

<style>
    #activityPage {
        display: flex;
        flex-direction: column;
    }

    #activityInfo {
        display: flex;
        gap: 1em;
        justify-content: center;
        flex-wrap: wrap;
    }

    #topRowButtons {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
    }

    #editDeleteButton {
        display: flex;
        justify-content: flex-end;
        gap: 1em;
        flex-wrap: wrap;
    }
</style>
