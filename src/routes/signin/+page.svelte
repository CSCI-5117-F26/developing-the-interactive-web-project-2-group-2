<script lang='ts'>
    import { enhance } from '$app/forms';
    let signUpFlag = $state(false);
</script>

<div class='auth'>
    {#if signUpFlag == false}
        <h1>Login</h1>
        <form class="stack" method='POST' action='?/login' use:enhance>
            <label>Email <input type="email" name='email' required></label>
            <label>Password<input type="password" name='password' required></label>
            <button>Login</button>
        </form>
        <button onclick={()=>{signUpFlag = true}}>Signup</button>
    {:else}
        <h1>Sign Up</h1>
        <form class="stack" method='POST' action='?/signup' use:enhance>
            <label>Name <input type="text" name='name' required></label>
            <label>Email <input type="email" name='email' required></label>
            <label>Password<input type="password" name='password' required></label>
            <button>Sign up</button>
        </form>
        <button onclick={()=>{signUpFlag = false}}>Login</button>
    {/if}
</div>

<style>
	.auth {
		box-sizing: border-box;
		max-width: 380px;
		margin: 2rem auto 0;
		padding: 2rem;
		border: var(--border);
	}

	.auth input {
		box-sizing: border-box;
	}

	.auth button {
        margin-top: var(--small-gap);
		box-sizing: border-box;
		width: 100%;
	}

	h1 {
		text-align: center;
	}
    
</style>
