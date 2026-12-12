<script lang="ts">
    import { enhance } from "$app/forms";
    import ProfilePic from "./ProfilePic.svelte";
    let { profile, form } = $props();
	let name = $state(profile?.name ?? "");
	let bio = $state(profile?.bio ?? "");
</script>
<div>
    <form class="stack" method='POST' action='?/editProfile' enctype="multipart/form-data" 
    use:enhance = {() => {
            return async ({ update }) => {
                await update({ reset: false });
            }; }}>
        <div class="picture">
            <ProfilePic size={96}/>
            <label> Profile picture <input type="file" name="image"/></label>
        </div>
        <label>Name<input type="text" name='name' bind:value={name}></label>
        <label>Bio<textarea name='bio' bind:value={bio}></textarea></label>
        <button>Save</button>
    </form>
</div>

<style>
	form {
		max-width: 600px;
	}

	.picture {
		display: flex;
		align-items: center;
		gap: var(--med-gap);
	}

	.picture label {
		flex: 1;
	}
</style>

