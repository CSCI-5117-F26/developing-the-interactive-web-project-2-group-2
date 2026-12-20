<script lang='ts'>
    import {enhance} from "$app/forms";
	import { onMount } from "svelte";
	import EditableCharm from "./EditableCharm.svelte";
	import { DEFAULT_CHARM_COLOR, DEFAULT_CHARM_EMOJI } from "./EditableCharm.svelte";
	import defaultActivityImg from '#lib/assets/activities/default_activity_img.jpg';

    let { friends = [], defaultTitle = "" } = $props();

	let participantsList = $state<{ id: string; name: string }[]>([]);
	let selectedId = $state('');

	let charmColor = $state(DEFAULT_CHARM_COLOR);
	let charmEmoji = $state(DEFAULT_CHARM_EMOJI);

	function addFriendActivity() {
        if (selectedId == '') return;
        const inList = participantsList.some((p) => p.id == selectedId);
        if (inList) return;

        const friend = friends.find((f: any) => f.accountId.$oid == selectedId);
        if (friend) {
            participantsList = [...participantsList, { id: friend._id.$oid, name: friend.name }];
            selectedId = '';
        }
    }

	function removeFriendActivity(id: string) {
		participantsList = participantsList.filter((p) => p.id != id);
	}

	let imagePreview = $state(defaultActivityImg);
	function updateImg(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			imagePreview = URL.createObjectURL(file);
		} 
		else {
			imagePreview = '';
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

<!-- Creates new activity, DOES NOT schedule it! -->
<div class='new-activity stack'>
	<div>
		<h1>Create New Activity</h1>
		<EditableCharm bind:color="{charmColor}" bind:emoji="{charmEmoji}"></EditableCharm>
	</div>
    <form class="stack" method='post' action='?/create' enctype="multipart/form-data" use:enhance>
		<input type="hidden" name="charmColor" value={charmColor} />
		<input type="hidden" name="charmEmoji" value={charmEmoji} />
		<input type='hidden' name='participants' value={JSON.stringify(participantsList)} />
		<input type="hidden" name="timezone" value={timezone} />
        <label class="label">Title <input class="input" type="text" name='title' required value={defaultTitle}></label>
        <label class="label">Date <input class="input" type="date" name="date" min={today}> </label>
        <label class="label">Location <input class="input" type='text' name='location'></label>
        <label class="label">Number of participants <input class="input" type="number" name='size'></label>
        <!-- TODO: allow users to enter multiple users' names -->
        <div>
			<label class="label">
				Participants
				<div class="select">
					<select bind:value={selectedId}>
						<option value="">Add a friend</option>
						{#each friends as friend}
							<option value={friend.accountId.$oid}>{friend.name}</option>
						{/each}
					</select>
				</div>
			</label>
			<button class="button" type="button" onclick={addFriendActivity}>Add</button>

			<ul>
				{#each participantsList as participant}
					<li>
						{participant.name}
						<button type="button" class="button is-danger" onclick={() => removeFriendActivity(participant.id)}>Remove</button>
					</li>
				{/each}
			</ul>
		</div>
        <label class="label">Description <textarea class="textarea" name='description'></textarea></label>
		<p class="label">Activity Image</p>

		<div class="file">
			<label class="file-label">
				<input class="file-input" type="file" id="act-img" name="image" accept="image/*" onchange={updateImg}/>
				<span class="file-cta">
					<span class="file-label">
						<i class="fas fa-upload"></i>
						Upload image
					</span>
				</span>
			</label>		
		</div>
		<div>
		<!-- TODO: Add a range of default images to select. e.g button options for themes and based on theme, replace preview image, the button could be an image with text overlay -->
		<!-- Example themes: Dinning, Holiday (will prob need to use AI for this)  -->
		 <!-- Based on those themes,  each theme will have a set of default images e.g. Theme Holidays will have 7 images, user clikck on theme button, and will display thumbnial of images, when clicking on thumbnails, it will replace the preview image -->
			<p class="label">Or choose a default image</p>
		</div>
		{#if imagePreview}
			<div>
				<p class="label">Activity image preview</p>
				<img class="image-preview" src={imagePreview} alt={`${imagePreview} image preview`} />
			</div>
		{/if}
        <button class="button">Create Activity</button>
    </form>
</div>

<style>
    .image-preview {
        width: 25%;
    }
</style>

