<script lang='ts'>
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
	import favicon from '#lib/assets/favicon.svg';
</script>

<div class="card" id='landing'>
	<!-- TODO: make it not a card and more fun!! -->
	<h1 class="title">Charms</h1>
	<div class="card-image">
		<figure class="image">
			<img src={favicon} alt="Charms logo" />
		</figure>
	</div>
    
    <button class="button" onclick={()=>{goto(resolve('/signin'))}}>Try it Now!</button>
</div>

<style>
    #landing {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--big-gap);
		box-sizing: border-box;
		max-width: 380px;
		margin: 2rem auto 0;
		padding: 2rem;
		border: var(--border);
	}
</style>

