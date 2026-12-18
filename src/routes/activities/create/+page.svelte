<script lang='ts'>
    import CreateActivity from "#lib/CreateActivity.svelte";

    let { data } = $props();
</script>

<!-- Creates new activity, DOES NOT schedule it! -->
<div class='newActivity'>
    <CreateActivity friends={ data.friends } defaultTitle={data.defaultTitle}/>
</div>
