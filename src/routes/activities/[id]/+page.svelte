<script lang='ts'>
    import FriendCard from '#lib/FriendCard.svelte';
    import Charm from '#lib/Charm.svelte';
    import EditableCharm from '#lib/EditableCharm.svelte';
    import { enhance } from '$app/forms';
    import { onMount } from 'svelte';
    import { goto, refreshAll } from '$app/navigation';
    import {resolve} from '$app/paths';
    import { DEFAULT_CHARM_COLOR, DEFAULT_CHARM_EMOJI } from '#lib/EditableCharm.svelte';
    import { getActivityImage, defaultActivityImages } from '#lib/activityImages.ts';

    let {data} = $props();
    let {activity, userId} = $derived(data);
    let availableFriends = $derived(data.availableFriends ?? []);
    let participantsList = $state([...activity.participants]);
    function getParticipantId(id: any): string {
        return String(id?.$oid ?? id);
    }
    let friendsToAdd = $derived(availableFriends.filter(
        (friend: any) =>
        !participantsList.some( (participant) => getParticipantId(participant.id) === getParticipantId(friend.accountId) )
        )
    );

    let editFlag = $state(false);
    let dateString = $state('');
    if (activity.date != null) {
        dateString = String(activity.date.$date).slice(0, 10);
    }
    
    let selectedFriendId = $state('');
    let requestSent = $state(false);
	let charmColor = $state(activity.charmColor || DEFAULT_CHARM_COLOR);
	let charmEmoji = $state(activity.charmEmoji || DEFAULT_CHARM_EMOJI);

    function addFriend() {
        if (!selectedFriendId) return;
        // console.log(selectedFriendId);

        const alreadyInList = participantsList.some((p) => getParticipantId(p.id) === selectedFriendId);
        if (alreadyInList) {
            selectedFriendId = '';
            return;
        }
        const friend = availableFriends.find((f: any) => getParticipantId(f.accountId) === selectedFriendId);
        // console.log(friend);
        if (friend) {
            participantsList = [...participantsList, { id: friend.accountId, name: friend.name }];
            selectedFriendId = '';
        }
        selectedFriendId = '';
        // console.log(participantsList);
    }

    function removeFriend(id: string) {
        if (getParticipantId(id) === getParticipantId(activity.creator)) {
            return;
        }
        participantsList = participantsList.filter((p) => getParticipantId(p.id) !== getParticipantId(id));
    }

    // helper function to serach participants list for specific user
    function searchParticipantsList(userId: string) {
        return participantsList.some( (participant) => getParticipantId(participant.id) === userId );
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
    let imagePreview = $state(getActivityImage(activity));
    let imageInput: HTMLInputElement;
    let selectedDefaultImg = $state(activity.defaultImage ?? '');
	function updateImg(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
            selectedDefaultImg = '';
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
    // Default images grouped by theme
    let themes = {
        Indoor: [
            { id: 'cooking', src: defaultActivityImages.cooking },
            { id: 'dining', src: defaultActivityImages.dining },
            { id: 'games', src: defaultActivityImages.games },
            { id: 'movie', src: defaultActivityImages.movie },
            { id: 'study', src: defaultActivityImages.study }
        ],
        Outdoor: [
            { id: 'biking', src: defaultActivityImages.biking },
            { id: 'camping', src: defaultActivityImages.camping },
            { id: 'hiking', src: defaultActivityImages.hiking },
            { id: 'ice-skating', src: defaultActivityImages['ice-skating'] }
        ],
        Holidays: [
            { id: 'christmas', src: defaultActivityImages.christmas },
            { id: 'halloween', src: defaultActivityImages.halloween },
            { id: 'new-year', src: defaultActivityImages['new-year'] },
            { id: 'valentines', src: defaultActivityImages.valentines },
            { id: 'birthday', src: defaultActivityImages.birthday }
        ]
    };

    let themeNames = Object.keys(themes) as (keyof typeof themes)[];
    let selectedTheme = $state<keyof typeof themes | ''>('');
    function selectTheme(theme: keyof typeof themes) {
        selectedTheme = theme;
    }
    function selectDefaultImg(id: string, src: string) {
        selectedDefaultImg = id;
        imagePreview = src;
        if (imageInput) {
            imageInput.value = '';
        }
    }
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
            <figure class="image">
                <img class="act-img" src={getActivityImage(activity)} alt={`${activity.title} image`} />
            </figure>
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
        <div id="info-col">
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
            <input type="hidden" name="defaultImg" value={selectedDefaultImg} />
            <div id="img-col">
                <p class="label">Activity Image</p>
                <div class="file">
                    <label class="file-label">
                        <input bind:this={imageInput} class="file-input" type="file" id="act-img" name="image" accept="image/*" onchange={updateImg}/>
                        <span class="file-cta">
                            <span class="file-label">
                                <i class="fas fa-upload"></i>
                                Replace image
                            </span>
                        </span>
                    </label>
                </div>
                <!-- The themes ideas for default images like indoor, outdoor, celebrations are generated using AI help, images are from https://www.magnific.com -->
                <div>
                    <p class="label mb-2">Choose a default image</p>
                    <div class="theme-buttons">
                        {#each themeNames as theme}
                            <button type="button" class="button" class:is-primary={selectedTheme === theme} aria-pressed={selectedTheme === theme} onclick={() => selectTheme(theme)}>
                                {theme}
                            </button>
                        {/each}
                    </div>

                    {#if selectedTheme !== ''}
                        <div class="image-gallery">
                            {#each themes[selectedTheme] as image}
                                <button type="button" class:selected-image={selectedDefaultImg === image.id} class="thumbnail-button" onclick={() => selectDefaultImg(image.id, image.src)} >
                                    <img src={image.src} alt={`${selectedTheme} activity option`} />
                                </button>
                            {/each}
                        </div>
                    {/if}
                </div>
                {#if imagePreview}
                    <div>
                        <p class="label">Activity image preview</p>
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
                                {#each friendsToAdd as friend}
                                    <option value={getParticipantId(friend.accountId)}>{friend.name}</option>
                                {/each}
                            </select>
                        </div>
                    </label>
                    <button class="button" type="button" onclick={addFriend}>Add</button>

                    <ul class="mt-2">
                        {#each participantsList as participant}
                            <li class="mt-2">
                                {participant.name}
                                {#if getParticipantId(participant.id) !== getParticipantId(activity.creator)}
                                    <button class="button is-danger is-small" type="button" onclick={() => removeFriend(participant.id)}>Remove</button>
                                {:else}
                                    <span class="tag is-info">Creator</span>
                                {/if}
                            </li>
                        {/each}
                    </ul>
                </div>
                <div id='details' class="field is-grouped is-grouped-multiline mb-4">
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
        grid-template-columns: 240px 1fr minmax(0, 1fr); 
        gap: 2rem; 
    } 

    @media (max-width: 768px) { 
        #activityInfo, 
        #editForm { 
            grid-template-columns: 1fr; 
        } 
    } 
    #img-col,
    #info-col {
        min-width: 0;
    }
    .image-preview {
        width: 90%;
    }
    .image-gallery {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        margin: 10px 0 20px;
    }

    .thumbnail-button {
        width: 100%;
        aspect-ratio: 4 / 3;
        padding: 0;
        border: 2px solid transparent;
        border-radius: 8px;
        overflow: hidden;
        cursor: pointer;
        background: none;
    }

    .thumbnail-button img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }
    .selected-image {
        border: 3px solid #34657F;
    }
    .theme-buttons {
        display: flex;
        flex-wrap: nowrap;
        gap: 8px;
        margin: 10px 0 20px;
    }
    .theme-buttons .button {
        flex: 1;
        min-width: 0;
        padding-left: 8px;
        padding-right: 8px;
        font-size: 0.85rem;
    }
</style> 
