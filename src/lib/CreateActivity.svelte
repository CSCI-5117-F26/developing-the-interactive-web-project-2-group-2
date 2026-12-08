<script lang='ts'>
    import {enhance} from "$app/forms";
</script>

<!-- Creates new activity, DOES NOT schedule it! -->
<!-- TODO: work on images -->
<div class='new-activity stack'>
    <h1>Create New Activity</h1>
    <form class="stack" method='post' action='?/create' enctype="multipart/form-data" use:enhance>
        <label>Title <input type="text" name='title' required></label>
        <label>Date <input type="date" name='date'></label>
        <label>Location <input type='text' name='location'></label>
        <label>Number of participants <input type="number" name='size' min=1 required></label>
        <label>Participants <input type='text' name='participants'></label>
        <!-- TODO: allow users to enter multiple users' names -->
        <label>Description <textarea name='description' required></textarea></label>
        <label>Image <input type="file" name='image'/></label>
        <button>Create</button>
    </form>
</div>

