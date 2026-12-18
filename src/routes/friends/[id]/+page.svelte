<script lang='ts'>
    import ProfilePic from '#lib/ProfilePic.svelte';
    
    let {data} = $props();
    let {profile} = $derived(data);
</script>

<div id='friendInfo'>
    <ProfilePic
        src={typeof profile?.image === 'string' ? profile.image : undefined}
        size={96}
    />
    <div>
        <h1>{profile.name}</h1>
        <p>Bio: {profile.bio}</p>
    </div>
</div>

<form method='post' action='?/removeFriend'>
    <input class="input" type='hidden' name='targetAccId' value={profile.accountId.$oid}/>
    <button class="button is-danger">Remove Friend</button>
</form>

<style>
    #friendInfo {
        display: flex;
        flex-direction: column;
        gap: 1em;
        justify-content: center;
        flex-wrap: wrap;
    }
</style>
