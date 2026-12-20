<script lang='ts'>
    import {enhance} from "$app/forms";
	import { onMount } from "svelte";
	import EditableCharm from "./EditableCharm.svelte";
	import { DEFAULT_CHARM_COLOR, DEFAULT_CHARM_EMOJI } from "./EditableCharm.svelte";
	import defaultActivityImg from '#lib/assets/activities/default_activity_img.jpg';

	// import default activity images, -images are from https://www.magnific.com
	import christmasImg from '#lib/assets/activities/celebrations/christmas.png';
	import halloweenImg from '#lib/assets/activities/celebrations/halloween.jpg';
	import newYearImg from '#lib/assets/activities/celebrations/new_year.png';
	import valentinesImg from '#lib/assets/activities/celebrations/valentine.png';
	import birthdayImg from '#lib/assets/activities/celebrations/birthday.png';

	import cookingImg from '#lib/assets/activities/indoor/cooking.png';
	import diningImg from '#lib/assets/activities/indoor/dining.png';
	import gamesImg from '#lib/assets/activities/indoor/games.png';
	import movieImg from '#lib/assets/activities/indoor/movie.png';
	import studyImg from '#lib/assets/activities/indoor/study.png';

	import bikingImg from '#lib/assets/activities/outdoor/bicyling.png';
	import campingImg from '#lib/assets/activities/outdoor/camping.jpg';
	import hikingImg from '#lib/assets/activities/outdoor/hiking.png';
	import iceSkatingImg from '#lib/assets/activities/outdoor/ice_skating.png';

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
			selectedDefaultImg = '';
			imagePreview = URL.createObjectURL(file);
		} 
		else {
			imagePreview = defaultActivityImg;
		}
	}
	let today = $state('');
	let timezone = $state('');
	onMount(() => {
		let now = new Date();
		today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
		timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	});

	// Default images for activity themes
	let themes = {
		Indoor: [
			{ id: 'cooking', src: cookingImg },
			{ id: 'dining', src: diningImg },
			{ id: 'games', src: gamesImg },
			{ id: 'movie', src: movieImg },
			{ id: 'study', src: studyImg }
		],
		Outdoor: [
			{ id: 'biking', src: bikingImg },
			{ id: 'camping', src: campingImg },
			{ id: 'hiking', src: hikingImg },
			{ id: 'ice-skating', src: iceSkatingImg }
		],
		Holidays: [
			{ id: 'christmas', src: christmasImg },
			{ id: 'halloween', src: halloweenImg },
			{ id: 'new-year', src: newYearImg },
			{ id: 'valentines', src: valentinesImg },
			{ id: 'birthday', src: birthdayImg }
		]
	};

	let themeNames = Object.keys(themes) as (keyof typeof themes)[];
	let selectedTheme = $state<keyof typeof themes | ''>('');
	let selectedDefaultImg = $state('');
	function selectTheme(theme: keyof typeof themes) {
		selectedTheme = theme;
	}
	let imageInput: HTMLInputElement;
	function selectDefaultImg(id: string, src: string) {
		selectedDefaultImg = id;
		imagePreview = src;
		if (imageInput) {
			imageInput.value = '';
		}
	}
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
		<input type="hidden" name="defaultImg" value={selectedDefaultImg} />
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
				<input bind:this={imageInput} class="file-input" type="file" id="act-img" name="image" accept="image/*" onchange={updateImg}/>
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
		<!-- Example themes: Dinning, Celebrations,  (will prob need to use AI for this)  -->
		 <!-- Based on those themes,  each theme will have a set of default images e.g. Theme Holidays will have 7 images, user clikck on theme button, and will display thumbnial of images, when clicking on thumbnails, it will replace the preview image -->
			
		<p class="label">Or choose a default image</p>
		<div class="theme-buttons">
			{#each themeNames as theme}
				<button type="button" class:theme-selected={selectedTheme === theme} class="button file-cta" onclick={() => selectTheme(theme)} >
					{theme}
				</button>
			{/each}
		</div>
		{#if selectedTheme !== ''}
			<p class="label">Choose an image</p>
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
        <button class="button">Create Activity</button>
    </form>
</div>

<style>
    .image-preview {
        width: 25%;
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
		gap: 12px;
		margin: 10px 0 20px;
	}
</style>

