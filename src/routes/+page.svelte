<script lang="ts">
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
</script>

<section class="splash" aria-labelledby="splash-title">
	<div class="splash-content">
		<div class="hero-art" aria-hidden="true">
			<img src={favicon} alt="" />
			<span class="charm-badge badge-flower">🌼</span>
			<span class="charm-badge badge-cake">🍰</span>
			<span class="charm-badge badge-boat">🛶</span>
			<span class="charm-badge badge-drink">🍹</span>
		</div>

		<h1 id="splash-title" class="splash-title">Charms</h1>
		<p class="splash-description">
			Turn your bucket list into plans with friends, and collect a charm for every adventure.
		</p>
		<a class="button is-primary splash-cta" href={resolve('/signin')}>Try it Now!</a>
	</div>
</section>

<style>
	.splash {
		box-sizing: border-box;
		display: grid;
		min-height: max(26rem, calc(100vh - 3rem));
		place-items: center;
		overflow: hidden;
		border: 1px solid #d5e5ee;
		background-color: var(--charm-blue);
		text-align: center;
	}

	.splash-content {
		display: flex;
		width: min(100% - 2rem, 24rem);
		flex-direction: column;
		align-items: center;
		gap: 1.15rem;
		padding: 2rem 0;
	}

	.hero-art {
		position: relative;
		width: 15rem;
		height: 10rem;
	}

	.hero-art img {
		position: absolute;
		top: 0.1rem;
		left: 50%;
		width: 8.5rem;
		height: 9.5rem;
		object-fit: contain;
		transform: translateX(-50%);
	}

	.charm-badge {
		position: absolute;
		display: grid;
		width: 2.8rem;
		height: 2.8rem;
		place-items: center;
		border: 2px solid var(--charm-black);
		border-radius: 50%;
		font-size: 1.25rem;
	}

	.badge-flower {
		top: 1.4rem;
		left: 0.8rem;
		background: var(--charm-yellow);
	}

	.badge-cake {
		top: 0.3rem;
		right: 0.8rem;
		background: var(--charm-pink);
	}

	.badge-boat {
		bottom: 0.2rem;
		left: 1.5rem;
		background: var(--charm-warning);
	}

	.badge-drink {
		right: 1.2rem;
		bottom: 0.5rem;
		background: var(--charm-lime);
	}

	.splash-title {
		margin: 0 !important;
		color: var(--charm-black) !important;
		font-size: 3rem !important;
		line-height: 1.1;
	}

	.splash-description {
		max-width: 20rem;
		margin: 0;
		font-size: 1.05rem;
		line-height: 1.5;
	}

	.splash-cta {
		min-width: 8.5rem;
		margin-top: 0.35rem;
		padding: 0.55rem 1.25rem;
	}

	@media (max-width: 480px) {
		.splash-content {
			gap: 0.9rem;
		}

		.splash-title {
			font-size: 2.5rem !important;
		}
	}
</style>
