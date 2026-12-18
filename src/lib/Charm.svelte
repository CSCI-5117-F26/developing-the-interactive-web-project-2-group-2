<script lang="ts">
	let { color, emoji, size=2.5 } = $props();
</script>

<div
	class="charmCircle"
	style:background-color={color}
    style:width={size}rem;
    style:height={size}rem;
>
    <span class="emoji" style:font-size={size/1.8}rem>{emoji}</span>
</div>

<style>
	.charmCircle {
		display: inline-flex;
        align-items: center;
		justify-content: center;
		border-radius: 50%;
	}
</style>