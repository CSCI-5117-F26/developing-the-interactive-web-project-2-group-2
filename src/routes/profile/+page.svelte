<script lang="ts">
	import ProfileHeader from '#lib/ProfileHeader.svelte';
	import ProfileForm from '#lib/ProfileForm.svelte';
    import {enhance} from "$app/forms";
    import { resolve } from "$app/paths";
    import CharmDisplay from '#lib/CharmDisplay.svelte';

	let { data, form } = $props();
	const profile = $derived(data.profile);
    const pastActivities = $derived(data.pastActivities);
	let addBucketlistText = $state("");
	const items = $derived((profile?.bucketlist ?? []).slice().reverse());
	let showEdit = $state(false);
	let gridView = $state(true);
    let newItem = $state('');
</script>

<div id="profile" class="stack">
	<ProfileHeader {profile} count={items.length}>
		<button class="button is-small" aria-label="Edit" onclick={() => (showEdit = !showEdit)}> edit </button>
	</ProfileHeader>

	{#if showEdit}
		<div class="box"><ProfileForm {profile} {form} /></div>
	{/if}

	<div class="buttons is-right mb-0">

		<button class="button" onclick={() => (gridView = !gridView)}>
			{gridView ? 'List view' : 'Grid view'}
		</button>

		<a
			class="button is-primary"
			aria-label="Add bucket list item"
			href={resolve('/activities/create')}
		>
			+
		</a>
	</div>

    <form class="level-right" method="post" action="?/addBucketlist" use:enhance>
        <div class="field has-addons">
            <div class="control">
                <input class="input" type="text" name="bucketlistInput" placeholder="Add bucket list item" bind:value={newItem} />
            </div>
            <div class="control"><button class="button is-primary">+</button></div>
        </div>
    </form>

	{#if items.length == 0}
		<p>No bucketlist items</p>
	{:else}
		<div class={gridView ? 'fixed-grid has-2-cols-mobile has-4-cols' : ''}>
			<div class={gridView ? 'grid' : 'stack'}>
				{#each items as item}
					<div class="cell">
						<div class="card bucketlist-entry">
							<div class="card-content">
								<a
									class="title is-4"
									href={`${resolve('/activities/create')}?${new URLSearchParams({ title: item.text })}`}
								>
									{item.text}
								</a>
							</div>
							<footer class="card-footer">
                                <form class="card-footer-item" method="post" action="?/toggleBucketlistPrivacy" use:enhance>
									<input type="hidden" name="bucketlistText" value={item.text} />
									<button class="button is-danger is-light is-small">
                                        {#if item.isPublic} Public
                                        {:else} Private
                                        {/if}
                                    </button>
								</form>
								<form class="card-footer-item" method="post" action="?/removeBucketlist" use:enhance>
									<input type="hidden" name="bucketlistText" value={item.text} />
									<button class="button is-danger is-light is-small">Remove</button>
								</form>
							</footer>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

<div id='pastCharms'>
    <h1 class="subtitle">Your Charms</h1>
    {#if pastActivities.length != 0}
        <CharmDisplay activities={pastActivities}></CharmDisplay>
    {:else}
        <p>Attend events to collect charms!</p>
    {/if}
</div>

<style>
    #profile {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        align-items: start;
    }

    #bucketlistInput {
        display: flex;
        gap: 0.5rem;
    }
</style>
