<script lang="ts">
    import { enhance } from "$app/forms";
    import ProfilePic from "./ProfilePic.svelte";
    import ImageUp from "@lucide/svelte/icons/image-up";

    import blueStarImg from "#lib/assets/profile/blueStar.jpg";
    import bunnyImg from "#lib/assets/profile/bunny.jpg";
    import catImg from "#lib/assets/profile/cat.jpg";
    import duckImg from "#lib/assets/profile/duck.jpg";
    import penguinImg from "#lib/assets/profile/penguin.jpg";
    import pinkStarImg from "#lib/assets/profile/pinkStar.jpg";

	let name = $state(profile?.name ?? "");
	let bio = $state(profile?.bio ?? "");

    let imagePreview = $state('');
    function updateImage(e: Event) {
        const input = e.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        if (file) {
            selectedDefaultProfile = '';
            imagePreview = URL.createObjectURL(file);
        } else {
            imagePreview = '';
        }
    }
    let defaultProfiles = [
        { id: 'blue-star', src: blueStarImg },
        { id: 'bunny', src: bunnyImg },
        { id: 'cat', src: catImg },
        { id: 'duck', src: duckImg },
        { id: 'penguin', src: penguinImg },
        { id: 'pink-star', src: pinkStarImg }
    ];

    let selectedDefaultProfile = $state('');
    let imageInput: HTMLInputElement;
    function selectProfile(id: string, src: string) {
        selectedDefaultProfile = id;
        imagePreview = src;
        imageInput.value = '';
    }
    let { profile, form, onSaved } = $props<{ profile: any; form: any; onSaved: () => void; }>();
</script>
<div>
    <form class="stack" method='POST' action='?/editProfile' enctype="multipart/form-data" 
    use:enhance = {() => {
            return async ({ result, update }) => {
                if (result.type === 'success') {
                    onSaved();
                }
                await update({ reset: false });
            }; }}>
        <div class="picture">
            {#if imagePreview}
                <img class="profile-preview" src={imagePreview} alt="Profile picture preview" />
            {:else}
                <ProfilePic size={96} src={typeof profile?.image === 'string' ? profile.image : undefined} />
            {/if}
            <div class="profile-upload">
                <label class="file-label">
                    <label class="label">Profile Picture</label>
                    <input class="file-input" type="file" name="image" accept="image/*" onchange={updateImage} bind:this={imageInput}/>
                    <span class="file-cta">
                        <span class="file-label"> Upload image <ImageUp /></span>
                    </span>
                </label>
                <p class="default-profiles"> Or choose one of the default profile pictures below. </p>
            </div>
        </div>
        <label class="label">Choose a profile picture</label>
        <div class="avatar-gallery">
            {#each defaultProfiles as pfp}
                <button type="button" class="profile-option"
                    class:selected-profile={selectedDefaultProfile === pfp.id}
                    onclick={() => selectProfile(pfp.id, pfp.src)}
                >
                    <img src={pfp.src} alt={`Default profile: ${pfp.id}`} />
                </button>
            {/each}
        </div>
        <input type="hidden" name="defaultProfile" value={selectedDefaultProfile} />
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
    .profile-preview {
        width: 96px;
        height: 96px;
        object-fit: cover;
        border-radius: 50%;
        border: var(--charm-border);
        box-shadow: 2px 2px 0px var(--charm-black);
    }
    .profile-upload {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
    }
    .default-profiles {
        margin-top: 0.5rem;
        font-size: 0.9rem;
    }
    .avatar-gallery {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 12px;
        max-width: 450px;
    }

    .profile-option {
        width: 100%;
        aspect-ratio: 1;
        padding: 0;
        border: 2px solid var(--charm-black) !important;
        border-radius: 50% !important;
        overflow: hidden;
        box-shadow: none !important;
    }

    .profile-option img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .profile-option.selected-profile {
        border: 3px solid var(--charm-hot-pink) !important;
        box-shadow: 2px 2px 0 var(--charm-black) !important;
    }

    @media (max-width: 480px) {
        .avatar-gallery {
            grid-template-columns: repeat(3, 1fr);
        }
    }

</style>

