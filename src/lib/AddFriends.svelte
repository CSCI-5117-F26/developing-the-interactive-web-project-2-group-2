<script lang="ts">
	import { enhance } from '$app/forms';

	let { form }: { form?: Record<string, any> | null } = $props();

	let search = $state('');

	function getAccountId(profile: any) {
		return profile.accountId?.$oid ?? profile.accountId;
	}


</script>

<div class="add-friends stack">
	<h1>Add New Friends</h1>

    <div id="search">
        <form method="post" action="?/search" use:enhance>
            <div class="field has-addons">
                <div class="control is-expanded">
                    <!-- TODO: add search icon -->
                    <input
                        class="input"
                        type="search"
                        name="search"
                        placeholder="Search..."
                        bind:value={search}
                    />
                </div>
                <div class="control">
                    <button class="button is-primary" type="submit">Search</button>
                </div>
            </div>
        </form>
    </div>
    

	{#if form?.error}
		<p>{form.error}</p>
	{/if}

	{#if form?.results}
		{#if form.results.length > 0}
			<ul>
				{#each form.results as profile}
					{@const id = getAccountId(profile)}
					<li>
						<span>{profile.name}</span>
						<form method="post" action="?/addFriend" use:enhance={()=>{markAdded(profile);}}>
							<input class="input" type="hidden" name="targetAccId" value={id} />
							<button
								class="button"
								type="submit"
							>
								Add
							</button>
						</form>
					</li>
				{/each}
			</ul>
		{:else}
			<p>No profiles found</p>
		{/if}
	{/if}
	{#if form?.added}
		<p class="has-text-success">
			Added {form.name} as a friend!
		</p>
	{/if}
</div>

