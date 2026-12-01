<script>
  import { enhance } from "$app/forms";

</script>
<div>
    <form method='POST' action='?/editProfile' enctype="multipart/form-data" use:enhance>
        <label>Name <input type="text" name='name'></label>
        <label>Profile picture <input type="file" name='image'></label>
        <label>Bio <textarea name='bio'></textarea></label>
        <button>Save</button>
    </form>
</div>
