<script lang='ts'>
    import FriendCard from '#lib/FriendCard.svelte';
    import Charm from '#lib/Charm.svelte';
    import EditableCharm from '#lib/EditableCharm.svelte';
    import { enhance } from '$app/forms';
    import { onMount } from 'svelte';
    import { goto, refreshAll } from '$app/navigation';
    import {resolve} from '$app/paths';
    import { DEFAULT_CHARM_COLOR, DEFAULT_CHARM_EMOJI } from '#lib/EditableCharm.svelte';

    let {data} = $props();
    let {activity, userId} = $derived(data);
    let availableFriends = $derived(data.availableFriends ?? []);

    let editFlag = $state(false);
    let dateString = $state('');
    if (activity.date != null) {
        dateString = String(activity.date.$date).slice(0, 10);
    }
    let participantsList = $derived(activity.participants);
    let selectedFriendId = $state('');
    let requestSent = $state(false);
	let charmColor = $state(activity.charmColor || DEFAULT_CHARM_COLOR);
	let charmEmoji = $state(activity.charmEmoji || DEFAULT_CHARM_EMOJI);

    function addFriend() {
        if (selectedFriendId == '') return;

        console.log(selectedFriendId);

        const alreadyInList = participantsList.some((p) => String(p.id?.$oid ?? p.id) === selectedFriendId);
        if (alreadyInList) return;

        const friend = availableFriends.find((f: any) => f.accountId.$oid == selectedFriendId);
        console.log(friend);
        if (friend) {
            participantsList = [...participantsList, { id: friend.accountId, name: friend.name }];
            selectedFriendId = '';
        }

        console.log(participantsList);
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
        // save participants list (participantsList)
        const url = '/api/activity';

        await fetch(url, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                list: participantsList, 
                activityId: activity._id.$oid})
        });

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
    let imagePreview = $state(activity.image ?? '');
	function updateImg(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			imagePreview = URL.createObjectURL(file);
		} 
	}

	let today = $state('');
	let timezone = $state('');
	onMount(() => {
		let now = new Date();
		today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
		timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	});
    </script>

<div id='activityPage' class="section pt-4">
    <div id='topRowButtons' class='mb-5'>
        <button class="button" onclick={()=>{goto(resolve('/activities'))}}>All Activities</button>
        <div id='editDeleteButton' class="buttons">
            {#if userId == activity.creator.$oid}
                {#if editFlag == false}
                    <button class="button" onclick={()=>{editFlag = true}}>Edit</button>
                    <button class="button is-danger" onclick={deleteActivity}>Delete</button>
                {:else}
                    <button class="button is-warning" onclick={()=>{editFlag = false}}>Cancel</button>
                {/if}
            {/if}
        </div>
    </div>
    <div id='activityInfo' class='box'>
        {#if editFlag == false}
        <div id='mediaColumn' class='has-text-centered'>
            {#if activity.image}
                <figure class='image'>
                    <img class='act-img' src={activity.image} alt={`${activity.title} image`}/>
                </figure>
            {:else}
                <p class='has-text-grey'>No image available</p>
            {/if}
            {#if activity.scheduled == false}
                {#if userId == activity.creator.$oid}
                <form method='POST' action='?/scheduled' use:enhance>
                    <input class="input" type="hidden" name='id' value={activity._id.$oid}>
                    <button class="button">Schedule!</button>
                </form>
                {:else if !searchParticipantsList(String(userId)) && !requestSent}
                <button class="button" onclick={join}>Ask to Join!</button>
                {/if}
            {/if}
        </div>
        <div id='infoColumn'>
            <h1 class='title is-3 mb-3'>{activity.title}</h1>
            <Charm color={activity.charmColor} emoji={activity.charmEmoji}></Charm>
            <div id='friendsList' class='mb-4'>
                {#if activity.participants?.length}
                    {#each activity.participants as participant}
                        <FriendCard friend={participant}/>
                    {/each}
                {:else}
                    <p class='has-text-grey'>No current participants</p>
                {/if}
            </div>
            <div id='details' class='tags mb-4'>
                <!-- TODO: CSS change to pill buttons -->
                {#if activity.date != null}
                    <span  class='tag is-info'>
                        {new Date(activity.date.$date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}
                    </span>
                {/if}
                <span class='tag'>{activity.location}</span>
                <span class='tag'>{activity.size}</span>
            </div>
            <p class='content'>{activity.description}</p>
        </div>
        {:else}
        <form id="editForm" method='POST' action="?/edit" enctype="multipart/form-data" use:enhance={update}>
            <input type='hidden' name='editFlag' bind:value={editFlag}/>
            <input type="hidden" name="charmColor" value={charmColor} />
		    <input type="hidden" name="charmEmoji" value={charmEmoji} />
            <input type="hidden" name="timezone" value={timezone} />
            <div class="replace-image-container">
                <div class="file">
                    <label class="file-label">
                        <input class="file-input" type="file" id="act-img" name="image" accept="image/*" onchange={updateImg}>
                        <span class="file-cta">
                            <span class="file-label">
                                <i class="fas fa-upload"></i>
                                Replace image
                            </span>
                        </span>
                    </label>
                </div>
                {#if imagePreview}
                    <div>
                        <p class="label">Image Preview</p>
                        <img class="image-preview" src={imagePreview} alt={`${imagePreview} image preview`} />
                    </div>
                {/if}
            </div>
            <div>
                <h1><label class="label">Title <input class="input" type="text" name='title' bind:value={activity.title}/></label></h1>
                <EditableCharm bind:color="{charmColor}" bind:emoji="{charmEmoji}"></EditableCharm>
                <div id='friendsList' class="mb-4">
                    <label class="label">
                        Participants
                        <div class="select">
                            <select bind:value={selectedFriendId}>
                                <option class="option" value="">Add a friend</option>
                                {#each availableFriends ?? [] as friend}
                                    <option value={friend.accountId.$oid}>{friend.name}</option>
                                {/each}
                            </select>
                        </div>
                    </label>
                    <button class="button" type="button" onclick={addFriend}>Add</button>

                    <ul class="mt-2">
                        {#each participantsList as participant}
                            <li class="mt-2">
                                {participant.name}
                                <button class="button is-danger is-small" type="button" onclick={() => removeFriend(participant.id)}>Remove</button>
                            </li>
                        {/each}
                    </ul>
                </div>
                <div id='details'  class="field is-grouped is-grouped-multiline mb-4">
                    <label class="label mr-3">Date <input class="input" type="date" name="date" min={today} bind:value={dateString}/></label>
                    <label class="label mr-3">Location <input class="input" type="text" name='location' bind:value={activity.location}/></label>
                    <label class="label">Size <input class="input" type="number" name='size' bind:value={activity.size}></label>
                </div>
                <label class="label">Description <textarea class="textarea" name='description'>{activity.description}</textarea></label>
                <button class="button is-primary mt-3">Save</button>
            </div>
        </form>
        {/if}
    </div>
</div>

<style> 
    #topRowButtons { 
        display: flex; 
        justify-content: space-between; 
        align-items: center; 
        gap: 1rem; 
    } 

    #activityInfo { 
        display: grid; 
        grid-template-columns: 240px 1fr; 
        gap: 2rem; 
        align-items: start; 
    } 

    #friendsList { 
        display: flex; 
        gap: 0.75rem; 
        flex-wrap: wrap; 
        align-items: center; 
    } 

    #editForm { 
        grid-column: 1 / -1; 
        display: grid; 
        grid-template-columns: 240px 1fr; 
        gap: 2rem; 
    } 

    @media (max-width: 768px) { 
        #activityInfo, 
        #editForm { 
            grid-template-columns: 1fr; 
        } 
    } 
</style> 
