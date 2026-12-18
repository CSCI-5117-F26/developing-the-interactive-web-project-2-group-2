<script lang="ts">
	import ProfileHeader from '#lib/ProfileHeader.svelte';
	import ProfileForm from '#lib/ProfileForm.svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	let { data, form } = $props();
	const profile = $derived(data.profile);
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

		<form class="level-right" method="post" action="?/addBucketlist" use:enhance>
			<div class="field has-addons">
				<div class="control">
					<input class="input" type="text" name="bucketlistInput" placeholder="Add bucket list item" bind:value={newItem} />
				</div>
				<div class="control"><button class="button is-primary">+</button></div>
			</div>
		</form>
	</div>
    

	{#if items.length == 0}
		<p>No bucketlist items</p>
	{:else}
		<div class={gridView ? 'fixed-grid has-2-cols-mobile has-4-cols' : ''}>
			<div class={gridView ? 'grid' : 'stack'}>
				{#each items as item}
					<div class="cell card">
						<div class="card-content">
							<a href={resolve('/activities/create/[title]', { title: item })}>
								<p class="title is-5">{item}</p>
							</a>
						</div>
						<footer class="card-footer">
							<form class="card-footer-item" method="post" action="?/removeBucketlist" use:enhance>
								<input type="hidden" name="bucketlistText" value={item} />
								<button class="button is-danger is-light is-small">Remove</button>
							</form>
						</footer>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>
