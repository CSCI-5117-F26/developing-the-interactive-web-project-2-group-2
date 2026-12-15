<script lang='ts'>
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
	import favicon from '#lib/assets/favicon.svg';
</script>

<div class='landing'>
    <div class='splash'> 
        <img src={favicon} alt="Charms logo" />
		<h1>Charms</h1>
    </div>
    
    <button class="button" onclick={()=>{goto(resolve('/signin'))}}>Try it Now!</button>
</div>

<style>
    .landing {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--big-gap);
		padding-top: 4rem;
	}

	.splash {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 20rem;
        height: 10rem;
		background: var(--color-box);
		border: var(--border);
	}
</style>

