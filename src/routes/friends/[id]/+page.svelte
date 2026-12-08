<script lang='ts'>
    let {data} = $props();
    let {profile} = $derived(data);
</script>

<div id='friendInfo'>
    <p>Image here</p>
    <!-- TODO: add image here -->
    <div>
        <h1>{profile.name}</h1>
        <p>Bio: {profile.bio}</p>
    </div>
</div>

<form method='post' action='?/removeFriend'>
    <input type='hidden' name='targetAccId' value={profile.accountId.$oid}/>
    <button>Remove Friend</button>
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
