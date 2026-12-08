<script lang='ts'>
    import AddFriends from "#lib/AddFriends.svelte";

    let { form } = $props();
</script>

<AddFriends {form} />