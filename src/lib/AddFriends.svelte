<script lang="ts">
	import { enhance } from '$app/forms';
	import Search from '@lucide/svelte/icons/search';

	let { form }: { form?: Record<string, any> | null } = $props();

	let search = $state('');

	function getAccountId(profile: any) {
		return profile.accountId?.$oid ?? profile.accountId;
	}


</script>

<div class="add-friends stack">
	<header class="friends-heading">
		<h1 class="has-text-dark">Find friends</h1>
		<p>Search for people by name and add them to your circle.</p>
	</header>

	<section class="friend-search box">
		<form method="post" action="?/search" use:enhance>
			<label class="label" for="friend-search">Search by name</label>
			<div class="friend-search-controls is-flex is-align-items-center">
				<div class="control is-expanded">
					<input
						id="friend-search"
						class="input"
						type="search"
						name="search"
						placeholder="Enter a name"
						autocomplete="off"
						bind:value={search}
					/>
				</div>
				<div class="control">
					<button class="button is-primary" type="submit">
						<span class="icon"><Search size={18} aria-hidden="true" /></span>
						<span>Search</span>
					</button>
				</div>
			</div>
		</form>
	</section>

	{#if form?.message || form?.error}
		<p class="notification is-danger is-light" role="alert">{form.message ?? form.error}</p>
	{/if}

	{#if form?.results}
		<section class="friend-results-section stack">
			<h2 class="subtitle">Search results</h2>
		{#if form.results.length > 0}
			<ul class="friend-results is-flex is-flex-direction-column">
				{#each form.results as profile}
					{@const id = getAccountId(profile)}
					<li class="friend-result box is-flex is-align-items-center is-justify-content-space-between">
						<span class="has-text-weight-semibold">{profile.name}</span>
						<form method="post" action="?/addFriend" use:enhance>
							<input type="hidden" name="targetAccId" value={id} />
							<button class="button is-primary" type="submit">Add friend</button>
						</form>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="notification is-warning is-light">No profiles found. Try a different name.</p>
		{/if}
		</section>
	{/if}
	{#if form?.added}
		<p class="has-text-success" role="status">Friend added successfully.</p>
	{/if}
</div>

<style>
	.add-friends {
		width: 100%;
	}

	.friends-heading p {
		margin-bottom: 0;
	}

	.friend-search form,
	.friend-search-controls {
		width: 100%;
	}

	.friend-search-controls {
		gap: var(--med-gap);
	}

	.friend-search-controls .control.is-expanded {
		flex: 1 1 0;
		min-width: 0;
	}

	.friend-search-controls .input {
		width: 100%;
	}

	.friend-search-controls .input,
	.friend-search-controls .button {
		height: 2.75rem;
	}

	.friend-results-section .subtitle {
		margin-bottom: 0;
	}

	.friend-results {
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.friend-result {
		gap: 1rem;
	}

	.friend-result form {
		flex: 0 0 auto;
		margin: 0;
	}

	@media (max-width: 480px) {
		.friend-result {
			align-items: flex-start;
			flex-direction: column;
		}

		.friend-result form,
		.friend-result .button {
			width: 100%;
		}
	}
</style>

