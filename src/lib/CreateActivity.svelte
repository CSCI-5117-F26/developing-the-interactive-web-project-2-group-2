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
	let selectedTheme = $state<keyof typeof themes | ''>('Indoor');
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
	<header class="activity-heading box is-flex is-align-items-center is-justify-content-space-between">
		<div>
			<h1 class="has-text-dark mb-1">Create New Activity</h1>
			<p class="mb-0">Plan something fun to do with your friends.</p>
		</div>

		<div class="charm-control is-flex is-align-items-center">
			<span>Activity charm</span>
			<EditableCharm bind:color="{charmColor}" bind:emoji="{charmEmoji}"></EditableCharm>
		</div>
	</header>
    <form class="activity-form stack box" method='post' action='?/create' enctype="multipart/form-data" use:enhance>
		<input type="hidden" name="charmColor" value={charmColor} />
		<input type="hidden" name="charmEmoji" value={charmEmoji} />
		<input type='hidden' name='participants' value={JSON.stringify(participantsList)} />
		<input type="hidden" name="timezone" value={timezone} />
		<div class="activity-details">
			<label class="label activity-field activity-field-wide mb-0">Title <input class="input" type="text" name='title' required value={defaultTitle}></label>
			<label class="label activity-field mb-0">Date <input class="input" type="date" name="date" min={today}> </label>
			<label class="label activity-field mb-0">Location <input class="input" type='text' name='location'></label>
			<label class="label activity-field activity-field-wide mb-0">Number of participants <input class="input" type="number" name='size'></label>
		</div>
		<input type="hidden" name="defaultImg" value={selectedDefaultImg} />
		<section class="participants-section stack">
			<div class="section-heading">
				<h2 class="subtitle mb-1">Invite friends</h2>
				<p class="mb-0">Add friends you'd like to include.</p>
			</div>
			<div class="field is-grouped is-align-items-flex-end participant-controls mb-0">
				<label class="label control is-expanded mb-0">
					Choose a friend
					<div class="select">
						<select bind:value={selectedId}>
							<option value="">Select a friend</option>
							{#each friends as friend}
								<option value={friend.accountId.$oid}>{friend.name}</option>
							{/each}
						</select>
					</div>
				</label>
				<button class="button" type="button" onclick={addFriendActivity}>Add friend</button>
			</div>
			<ul class="participant-list is-flex is-flex-wrap-wrap">
				{#each participantsList as participant}
					<li class="participant-item is-flex is-align-items-center">
						<span class="tag is-info">{participant.name}</span>
						<button type="button" class="button is-danger" onclick={() => removeFriendActivity(participant.id)}>Remove</button>
					</li>
				{/each}
			</ul>
		</section>
        <label class="label activity-description mb-0">Description <textarea class="textarea" name='description'></textarea></label>
		<section class="image-section stack">
			<div class="section-heading">
				<h2 class="subtitle mb-1">Activity image</h2>
				<p class="mb-0">Upload your own, or choose a theme image.</p>
			</div>
			<div class="file">
				<label class="file-label">
					<input bind:this={imageInput} class="file-input" type="file" id="act-img" name="image" accept="image/*" onchange={updateImg}/>
					<span class="file-cta">
						<span class="file-label">Upload image</span>
					</span>
				</label>
			</div>
			<div class="default-image-picker">
		<!-- TODO: Add a range of default images to select. e.g button options for themes and based on theme, replace preview image, the button could be an image with text overlay -->
		<!-- Example themes: Dinning, Celebrations,  (will prob need to use AI for this)  -->
		 <!-- Based on those themes,  each theme will have a set of default images e.g. Theme Holidays will have 7 images, user clikck on theme button, and will display thumbnial of images, when clicking on thumbnails, it will replace the preview image -->
			
		<p class="label mb-2">Choose a default image</p>
		<div class="theme-buttons is-flex is-flex-wrap-wrap">
			{#each themeNames as theme}
				<button type="button" class="button" class:is-primary={selectedTheme === theme} aria-pressed={selectedTheme === theme} onclick={() => selectTheme(theme)}>
					{theme}
				</button>
			{/each}
		</div>
		{#if selectedTheme !== ''}
			<p class="label mb-2">Choose an image</p>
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
				<div class="image-preview-card">
					<p class="label mb-2">Preview</p>
					<figure class="image is-4by3 image-preview">
						<img src={imagePreview} alt="Selected activity preview" />
					</figure>
				</div>
			{/if}
		</section>
        <button class="button is-primary is-fullwidth mt-4">Create Activity</button>
    </form>
</div>

<style>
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
		grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr));
		gap: 0.75rem;
		margin-top: 0.75rem;
	}

	.thumbnail-button {
		width: 100%;
		aspect-ratio: 4 / 3;
		padding: 0;
		border: var(--charm-border) !important;
		border-radius: 4px;
		overflow: hidden;
		cursor: pointer;
		background: var(--charm-box);
	}

	.thumbnail-button img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.thumbnail-button.selected-image {
		outline: 3px solid var(--charm-hot-pink);
		outline-offset: 2px;
	}

	.image-preview {
		max-width: 20rem;
		border: var(--charm-border);
		box-shadow: 2px 2px 0 var(--charm-black);
	}

	@media (max-width: 700px) {
		.activity-heading {
			align-items: flex-start;
			flex-direction: column;
		}

		.charm-control {
			align-self: stretch;
			justify-content: space-between;
		}

		.activity-details {
			grid-template-columns: 1fr;
		}

		.activity-field-wide {
			grid-column: auto;
		}
	}
</style>

