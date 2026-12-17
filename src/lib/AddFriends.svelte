<script lang="ts">
	import { enhance } from '$app/forms';

	let { form }: { form?: Record<string, any> | null } = $props();

	let search = $state('');
	let addedFriends = $state<{ id: string; name: string }[]>([]);

	function getAccountId(profile: any) {
		return profile.accountId?.$oid ?? profile.accountId;
	}

	function markAdded(profile: any) {
		const id = getAccountId(profile);
		if (!id || addedFriends.some((f) => f.id == id)) return;
		addedFriends = [...addedFriends, { id, name: profile.name }];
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
					{@const alreadyAdded = addedFriends.some((f) => f.id == id)}
					<li>
						<span>{profile.name}</span>
						<form method="post" action="?/addFriend" use:enhance={()=>{markAdded(profile);}}>
							<input class="input" type="hidden" name="targetAccId" value={id} />
							<button
								class="button"
								type="submit"
								disabled={alreadyAdded}
								// onclick={() => markAdded(profile)}
							>
								{alreadyAdded ? 'Added' : 'Add'}
							</button>
						</form>
					</li>
				{/each}
			</ul>
		{:else}
			<p>No profiles found</p>
		{/if}
	{/if}

	{#if addedFriends.length > 0}
		<div>
			<h1 class="label">Added Friends</h1>
			<ul>
				{#each addedFriends as friend}
					<li> - {friend.name}</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>

