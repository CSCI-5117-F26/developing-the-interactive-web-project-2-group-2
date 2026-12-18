<script lang='ts'>
    import {enhance} from "$app/forms";
	import EditableCharm from "./EditableCharm.svelte";
	import { DEFAULT_CHARM_COLOR, DEFAULT_CHARM_EMOJI } from "./EditableCharm.svelte";

    let { friends = [], defaultTitle = "" } = $props();

	let participantsList = $state<{ id: string; name: string }[]>([]);
	let selectedId = $state('');

	let charmColor = $state(DEFAULT_CHARM_COLOR);
	let charmEmoji = $state(DEFAULT_CHARM_EMOJI);

	function addFriendActivity() {
        if (selectedId == '') return;
        const inList = participantsList.some((p) => p.id == selectedId);
        if (inList) return;

        const friend = friends.find((f: any) => f.accountId.$oid == selectedId);
        if (friend) {
            participantsList = [...participantsList, { id: friend._id.$oid, name: friend.name }];
            selectedId = '';
        }
    }

	function removeFriendActivity(id: string) {
		participantsList = participantsList.filter((p) => p.id != id);
	}
</script>

<!-- Creates new activity, DOES NOT schedule it! -->
<!-- TODO: work on images -->
<div class='new-activity stack'>
	<div>
		<h1>Create New Activity</h1>
		<EditableCharm bind:color="{charmColor}" bind:emoji="{charmEmoji}"></EditableCharm>
	</div>
    <form class="stack" method='post' action='?/create' enctype="multipart/form-data" use:enhance>
		<input type="hidden" name="charmColor" value={charmColor} />
		<input type="hidden" name="charmEmoji" value={charmEmoji} />
		<input type='hidden' name='participants' value={JSON.stringify(participantsList)} />
        <label class="label">Title <input class="input" type="text" name='title' required value={defaultTitle}></label>
        <label class="label">Date <input class="input" type="date" name='date'></label>
        <label class="label">Location <input class="input" type='text' name='location'></label>
        <label class="label">Number of participants <input class="input" type="number" name='size'></label>
        <!-- TODO: allow users to enter multiple users' names -->
        <div>
			<label class="label">
				Participants
				<div class="select">
					<select bind:value={selectedId}>
						<option value="">Add a friend</option>
						{#each friends as friend}
							<option value={friend.accountId.$oid}>{friend.name}</option>
						{/each}
					</select>
				</div>
			</label>
			<button class="button" type="button" onclick={addFriendActivity}>Add</button>

			<ul>
				{#each participantsList as participant}
					<li>
						{participant.name}
						<button type="button" class="button is-danger" onclick={() => removeFriendActivity(participant.id)}>Remove</button>
					</li>
				{/each}
			</ul>
		</div>
        <label class="label">Description <textarea class="textarea" name='description'></textarea></label>
		<div class="file">
			<label class="file-label">
        		<label class="label">Image <input class="file-input" type="file" name='image'/></label>
				<span class="file-cta">
					<!-- TODO: add icon for upload -->
					<span class="file-icon">
					  <i class="fas fa-upload"></i>
					</span>
					<span class="file-label"> Upload image </span>
				</span>
			</label>
		</div>
        <button class="button">Create</button>
    </form>
</div>

