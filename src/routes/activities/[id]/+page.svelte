<script lang='ts'>
    import Charm from '#lib/Charm.svelte';
    import EditableCharm from '#lib/EditableCharm.svelte';
    import ProfilePic from '#lib/ProfilePic.svelte';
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

    function formatActivityDate(date: any): string {
        if (!date?.$date) return '';
        return new Date(date.$date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC'
        });
    }
</script>

<div id='activityPage'>
    <div class="is-flex is-justify-content-space-between is-align-items-center mb-4">
        <button class="button back-button" onclick={()=>{goto(resolve('/activities'))}}>All Activities</button>
        <div class="buttons mb-0">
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
    <div class="box p-0">
        {#if editFlag == false}
        <div class="columns is-gapless detail-main">
            <div class="column is-5 activity-media">
                <figure class="activity-image">
                    <img class="act-img" src={getActivityImage(activity)} alt={`${activity.title} image`} />
                </figure>
            </div>
            <div class="column is-7">
                <div class="p-4 activity-info">
                <h1 class="title is-3">{activity.title}</h1>
                <div class="tags mb-3">
                    {#if activity.date != null}
                        <span class='tag is-info'>{formatActivityDate(activity.date)}</span>
                    {/if}
                    {#if activity.location}
                        <span class='tag location-tag'>{activity.location}</span>
                    {/if}
                    {#if activity.size}
                        <span class='tag'>{String(activity.size).toLowerCase().includes('group') ? activity.size : 'Small group'}</span>
                    {/if}
                </div>
                {#if activity.description}
                    <p class="mb-4">{activity.description}</p>
                {/if}
                <div class="is-flex is-flex-wrap-wrap is-align-items-center participant-list">
                    <strong class="going-label">Going</strong>
                    {#if activity.participants?.length}
                        {#each activity.participants as participant}
                            <span class="tag is-rounded participant-chip">
                                <ProfilePic src={typeof participant?.image === 'string' ? participant.image : undefined} size={26} />
                                {#if participant.id}
                                    <a href={resolve('/friends/[id]', {id: getParticipantId(participant.id)})}>{participant.name}</a>
                                {:else}
                                    <span>{participant.name}</span>
                                {/if}
                            </span>
                        {/each}
                    {:else}
                        <p class='has-text-grey'>No current participants</p>
                    {/if}
                </div>
                </div>
            </div>
        </div>
        <div class="is-flex is-justify-content-space-between is-align-items-center p-3 detail-footer">
            <div class="is-flex is-align-items-center charm-reward">
                <Charm
                    color={activity.charmColor || DEFAULT_CHARM_COLOR}
                    emoji={activity.charmEmoji || DEFAULT_CHARM_EMOJI}
                    size={2.75}
                />
                <div class="ml-3">
                    <strong>Charm to earn</strong>
                    <span>Finish this activity to add it to your shelf.</span>
                </div>
            </div>
            {#if activity.scheduled == false}
                {#if userId == activity.creator.$oid}
                    <form method='POST' action='?/scheduled' use:enhance>
                        <input class="input" type="hidden" name='id' value={activity._id.$oid}>
                        <button class="button is-primary">Schedule It!</button>
                    </form>
                {:else if !searchParticipantsList(String(userId)) && !requestSent}
                        <button class="button is-primary" onclick={join}>Ask to Join</button>
                {/if}
            {:else}
                <span class="scheduled-label">Scheduled</span>
            {/if}
        </div>
        {:else}
        <form id="editForm" class="columns is-gapless" method='POST' action="?/edit" enctype="multipart/form-data" use:enhance={update}>
            <input type='hidden' name='editFlag' bind:value={editFlag}/>
            <input type="hidden" name="charmColor" value={charmColor} />
		    <input type="hidden" name="charmEmoji" value={charmEmoji} />
            <input type="hidden" name="timezone" value={timezone} />
            <input type="hidden" name="defaultImg" value={selectedDefaultImg} />
            <div class="column is-5 edit-image-panel">
                {#if imagePreview}
                    <div class="edit-image-preview">
                        <img class="image-preview" src={imagePreview} alt={`${activity.title} image preview`} />
                    </div>
                {/if}
                <div class="p-4">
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
                    <p class="label">Choose a default image</p>
                    <div class="buttons are-small">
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
                </div>
            </div>
            <div class="column is-7">
                <div class="p-4 edit-info-panel">
                <div class="is-flex is-align-items-flex-end edit-title-row">
                    <label class="label is-flex-grow-1 mr-4">
                        Title
                        <input class="input" type="text" name='title' bind:value={activity.title}/>
                    </label>
                    <div class="is-flex is-flex-direction-column is-align-items-center">
                        <span class="label">Charm</span>
                        <EditableCharm bind:color="{charmColor}" bind:emoji="{charmEmoji}" size={3}></EditableCharm>
                      </div>
                    </div>
                <div class="field">
                    <label class="label">Participants</label>
                    <div class="field has-addons">
                        <div class="control is-expanded">
                            <div class="select is-fullwidth">
                                <select bind:value={selectedFriendId}>
                                    <option class="option" value="">Add a friend</option>
                                    {#each friendsToAdd as friend}
                                        <option value={getParticipantId(friend.accountId)}>{friend.name}</option>
                                    {/each}
                                </select>
                            </div>
                        </div>
                        <div class="control">
                            <button class="button" type="button" onclick={addFriend}>Add</button>
                        </div>
                    </div>
                    <ul class="is-flex is-flex-wrap-wrap participant-list edit-participant-list">
                        {#each participantsList as participant}
                            <li class="tag is-rounded">
                                {participant.name}
                                {#if getParticipantId(participant.id) !== getParticipantId(activity.creator)}
                                    <button class="button is-small is-danger is-rounded" type="button" onclick={() => removeFriend(participant.id)} aria-label={`Remove ${participant.name}`}>×</button>
                                {:else}
                                    <span class="tag is-info">Creator</span>
                                {/if}
                            </li>
                        {/each}
                    </ul>
                </div>
                <div class="columns is-variable is-2 mb-0">
                    <div class="column">
                        <label class="label">Date <input class="input" type="date" name="date" min={today} bind:value={dateString}/></label>
                    </div>
                    <div class="column">
                        <label class="label">Location <input class="input" type="text" name='location' bind:value={activity.location}/></label>
                    </div>
                    <div class="column is-3">
                        <label class="label">Size <input class="input" type="number" name='size' bind:value={activity.size}></label>
                    </div>
                </div>
                <div class="field">
                    <label class="label">Description</label>
                    <div class="control">
                        <textarea class="textarea" name='description'>{activity.description}</textarea>
                    </div>
                </div>
                <div class="buttons is-right edit-actions">
                    <button type="button" class="button" onclick={() => {editFlag = false}}>Cancel</button>
                    <button class="button is-primary">Save</button>
                </div>
                </div>
            </div>
        </form>
        {/if}
    </div>
</div>

<style>
    #activityPage {
        max-width: 1120px;
        margin: 0 auto;
    }

    .detail-main.columns:not(:last-child) {
        margin: 0;
    }

    .activity-media {
        position: relative;
        min-height: 320px;
        overflow: hidden;
        border-right: var(--charm-border);
        background: linear-gradient(135deg, #fff1b8, #fff4ca 55%, #cfeafd);
    }

    .activity-image {
        position: absolute;
        inset: 0;
        margin: 0;
    }

    .act-img,
    .edit-image-preview img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .participant-list {
        gap: 0.5rem;
    }

    .going-label {
        flex-basis: 100%;
    }

    .participant-chip {
        height: auto;
        gap: 0.35rem;
        padding: 0.15rem 0.55rem 0.15rem 0.15rem;
    }

    .participant-chip :global(#ProfilePic) {
        width: 26px;
        height: 26px;
    }

    .participant-chip a,
    .participant-chip span {
        white-space: nowrap;
    }

    .detail-footer {
        border-top: var(--charm-border);
    }

    .charm-reward strong,
    .charm-reward span {
        display: block;
    }

    .edit-image-panel {
        min-width: 0;
        border-right: var(--charm-border);
        background: linear-gradient(135deg, #fff1b8, #fff4ca 55%, #cfeafd);
    }

    .edit-image-preview {
        height: 250px;
        overflow: hidden;
        border-bottom: var(--charm-border);
    }

    .edit-info-panel {
        min-width: 0;
    }

    .edit-title-row {
        gap: 1rem;
    }

    .edit-title-row > label {
        min-width: 0;
    }

    .edit-title-row .input {
        font-family: 'Bitcount Grid Double', monospace;
        font-size: 1.25rem;
    }

    .edit-title-row > div :global(button) {
        padding: 0;
        border: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
    }

    .edit-participant-list {
        gap: 0.5rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .edit-participant-list li {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        height: auto;
        padding: 0.15rem 0.25rem 0.15rem 0.65rem;
    }

    .edit-participant-list .button {
        width: 24px;
        height: 24px;
        padding: 0;
        line-height: 1;
    }

    .edit-actions {
        padding-top: 0.75rem;
        border-top: var(--charm-border);
    }

    .image-gallery {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 0.75rem;
        margin: 0.75rem 0;
    }

    .thumbnail-button {
        width: 100%;
        aspect-ratio: 4 / 3;
        padding: 0;
        overflow: hidden;
        border: 2px solid transparent !important;
        background: transparent !important;
        box-shadow: none !important;
    }

    .thumbnail-button img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .thumbnail-button.selected-image {
        border-color: #34657f !important;
    }

    @media (max-width: 768px) {
        .activity-media {
            min-height: 230px;
            border-right: 0;
            border-bottom: var(--charm-border);
        }

        .edit-image-panel {
            border-right: 0;
            border-bottom: var(--charm-border);
        }

        .edit-image-preview {
            height: 220px;
        }
    }

    @media (max-width: 520px) {
        .detail-footer {
            align-items: flex-start;
            flex-direction: column;
            gap: 1.5rem;
        }

        .detail-footer form,
        .detail-footer form .button,
        .detail-footer > .button {
            width: 100%;
        }
    }
</style>
