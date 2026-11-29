<script lang='ts'>
    import { enhance } from '$app/forms';
    let signUpFlag = $state(false);
</script>

<div id='authentication'>
    {#if signUpFlag == false}
        <h1>Login</h1>
        <form method='POST' action='?/login' use:enhance>
            <label>Email <input type="email" name='email' required></label>
            <label>Password<input type="password" name='password' required></label>
            <button>Login</button>
        </form>
        <button onclick={()=>{signUpFlag = true}}>Signup</button>
    {:else}
        <h1>Sign Up</h1>
        <form method='POST' action='?/signup' use:enhance>
            <label>Name <input type="text" name='name' required></label>
            <label>Email <input type="email" name='email' required></label>
            <label>Password<input type="password" name='password' required></label>
            <button>Sign up</button>
        </form>
        <button onclick={()=>{signUpFlag = false}}>Login</button>
    {/if}
</div>
