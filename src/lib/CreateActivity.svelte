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
			</label>		
		</div>
		<div>
		<!-- The themes ideas for default images like indoor, outdoor, celebrations are generated using AI help, images are from https://www.magnific.com -->
		<p class="label mb-2">Choose a default image</p>
		<div class="theme-buttons is-flex is-flex-wrap-wrap">
			{#each themeNames as theme}
				<button type="button" class="button" class:is-primary={selectedTheme === theme} aria-pressed={selectedTheme === theme} onclick={() => selectTheme(theme)}>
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
	.new-activity {
		width: 100%;
		max-width: 54rem;
		margin: 0 auto;
		gap: 1.5rem;
	}

	.activity-heading {
		gap: 1.5rem;
		background: linear-gradient(120deg, var(--charm-yellow), var(--charm-pink));
	}

	.activity-form {
		gap: 1.5rem;
	}

	.activity-details {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem 1.25rem;
	}

	.activity-field-wide {
		grid-column: 1 / -1;
	}

	.participants-section,
	.image-section {
		padding-top: 1.25rem;
		border-top: var(--charm-border);
	}

	.charm-control {
		gap: 0.75rem;
		font-weight: 700;
		white-space: nowrap;
	}

	.participant-controls {
		gap: 0.75rem;
	}

	.participant-controls .select {
		width: 100%;
	}

	.participant-list {
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.participant-item {
		gap: 0.5rem;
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

