<script lang='ts'>
    import AddFriends from "#lib/AddFriends.svelte";
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';
    import type { PageProps } from './$types';

    let { form }: PageProps = $props();
</script>

<div class="add-friends stack">
    <AddFriends {form} />
    <button class="button" onclick={() => goto(resolve('/dashboard'))}>Next</button>
    <button class="button is-primary" onclick={() => goto(resolve('/dashboard'))}>Skip</button>
</div>