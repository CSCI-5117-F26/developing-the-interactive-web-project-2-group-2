<!-- recommended by AI for popups, instead of using alert(). alert() did not always work -->
<script>
    let { showModal = $bindable(false), children } = $props();
    let dialog = $state();

    $effect(() => {
        if (showModal) dialog?.showModal();
        else dialog?.close();
    });
</script>

<dialog bind:this={dialog} onclose={() => (showModal = false)}>
    <div>
        {@render children?.()}
        <button type="button" onclick={() => (showModal = false)}>Close</button>
    </div>
</dialog>
