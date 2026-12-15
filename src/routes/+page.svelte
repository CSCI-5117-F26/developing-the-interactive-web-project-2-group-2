<script lang='ts'>
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
</script>

<div class='landing'>
    <div class='splash'> 
        <p>Image/Logo here</p>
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

