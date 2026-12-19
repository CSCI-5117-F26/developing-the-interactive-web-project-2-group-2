<script module lang="ts">
	export const DEFAULT_CHARM_COLOR = "#0000ff";
	export const DEFAULT_CHARM_EMOJI = "⭐";
	
</script>

<script lang="ts">
	import Charm from "./Charm.svelte";
    import Modal from "./Modal.svelte";
	import { onMount } from "svelte";

	let {
		color = $bindable(),
		emoji = $bindable(),
		size = 2.5
    } = $props();
	// document.querySelector('emoji-picker')?.addEventListener('emoji-click', event => console.log(event.detail));
	document.querySelector('emoji-picker')?.addEventListener('emoji-click', event => emoji=event.detail.unicode);


	let showModal = $state(false);
	let draftColor = $state(color);
	let draftEmoji = $state(emoji);

	function openModal() {
		draftColor = color;
		draftEmoji = emoji;
		showModal = true;
	}

	function saveEdits(e: Event) {
		e.preventDefault();
		color = draftColor;
		emoji = draftEmoji;
		showModal = false;
	}

	onMount(() => {
		import('emoji-picker-element');
	});
</script>

<button
	type="button"
	onclick={openModal}
	title={"Edit Charm"}
>
	<Charm {color} {emoji} {size} />
</button>

<Modal bind:showModal>
	<form onsubmit={saveEdits}>
		<h1>Edit Charm</h1>

		<div class="preview">
			<Charm color={draftColor} emoji={draftEmoji} size=5 />
		</div>

		<label>
			Color
			<input type="color" bind:value={draftColor} />
		</label>
		Emoji
		<emoji-picker class="light charm-picker"
			onemoji-click={(event) => {
				if (event.detail?.unicode) {
					draftEmoji = event.detail.unicode;
				}
			}}
		
			style:--button-hover-background= {draftColor}
			style:--button-active-background= {draftColor}
		></emoji-picker>

		<div class="buttons">
			<button type="button" onclick={() => (showModal = false)}>Cancel</button>
			<button type="submit">Done</button>
		</div>
	</form>
</Modal>

<style>
	.preview {
		display: flex;
		justify-content: center;
		padding: 0.5rem 0;
	}

	.buttons {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}

	:global(emoji-picker.charm-picker) {
		--background: #f3f4f6;
	}
</style>