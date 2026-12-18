<script module lang="ts">
	export const DEFAULT_CHARM_COLOR = "#0000ff";
	export const DEFAULT_CHARM_EMOJI = "⭐";
</script>

<script lang="ts">
	import Charm from "./Charm.svelte";
    import Modal from "./Modal.svelte";

	let {
		color = $bindable(),
		emoji = $bindable(),
		size = 2.5
    } = $props();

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

        <!-- TODO: make this a real emoji picker (library) -->
		<label>
			Emoji
			<input type="text" bind:value={draftEmoji} />
		</label>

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
</style>