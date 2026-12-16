<script lang='ts'>
    import {enhance} from "$app/forms";

    let { friends = [], defaultTitle = "" } = $props();

	let participantsList = $state<{ id: string; name: string }[]>([]);
	let selectedId = $state('');

	function addFriendActivity() {
        if (selectedId == '') return;
        const inList = participantsList.some((p) => p.id == selectedId);
        if (inList) return;

        const friend = friends.find((f: any) => f._id.$oid == selectedId);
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
    <h1>Create New Activity</h1>
    <form class="stack" method='post' action='?/create' enctype="multipart/form-data" use:enhance>
        <input type='hidden' name='participants' value={JSON.stringify(participantsList)} />

        <label>Title <input type="text" name='title' required value={defaultTitle}></label>
        <label>Date <input type="date" name='date'></label>
        <label>Location <input type='text' name='location'></label>
        <label>Number of participants <input type="number" name='size'></label>
        <!-- TODO: allow users to enter multiple users' names -->
        <div>
			<label>
				Participants
				<select bind:value={selectedId}>
					<option value="">Add a friend</option>
					{#each friends as friend}
						<option value={friend.accountId.$oid}>{friend.name}</option>
					{/each}
				</select>
			</label>
			<button type="button" onclick={addFriendActivity}>Add</button>

			<ul>
				{#each participantsList as participant}
					<li>
						{participant.name}
						<button type="button" onclick={() => removeFriendActivity(participant.id)}>Remove</button>
					</li>
				{/each}
			</ul>
		</div>
        <label>Description <textarea name='description'></textarea></label>
        <label>Image <input type="file" name='image'/></label>
        <button>Create</button>
    </form>
</div>

