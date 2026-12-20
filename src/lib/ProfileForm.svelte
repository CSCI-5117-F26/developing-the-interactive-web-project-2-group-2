<script lang="ts">
    import { enhance } from "$app/forms";
    import ProfilePic from "./ProfilePic.svelte";
    import ImageUp from "@lucide/svelte/icons/image-up";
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
            <div class="file">
                <label class="file-label">
                    <label class="label">Profile Picture</label>
                    <input class="file-input" type="file" name="image"/>
                    <span class="file-cta">
                        <span class="file-icon">
                          <i class="fas fa-upload"></i>
                        </span>
                        <span class="file-label"> Upload image <ImageUp /></span>
                    </span>
                </label>
            </div>
        </div>
        <label class="label">Name<input class="input" type="text" rows="1" name='name' bind:value={name}></label>
        <label class="label">Bio<textarea class="textarea" name='bio' bind:value={bio}></textarea></label>
        <button class="button">Save</button>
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

