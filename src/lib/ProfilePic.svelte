<script lang="ts">
	let { size = 64, src = undefined }: { size?: number; src?: string } = $props();
</script>

<div class="image" id="ProfilePic" style:--size="{size}px">
	{#if src}
		<img {src} alt="" />
	{/if}
</div>

<style>
	#ProfilePic {
		flex-shrink: 0;
		width: var(--size);
		height: var(--size);
		overflow: hidden;
		background: var(--charm-pink);
		border: var(--charm-border);
		border-radius: 50%;
	}

	#ProfilePic img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
	}
</style>