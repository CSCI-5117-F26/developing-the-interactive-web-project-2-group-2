<script lang='ts'>
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
</script>

<div id='landingPage'>
    <p>Image/Logo here</p>
    <button onclick={()=>{goto(resolve('/signin'))}}>Try it Now!</button>
</div>
