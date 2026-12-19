<script lang='ts'>
    import { enhance } from '$app/forms';
    let signUpFlag = $state(false);
    let showError = $state(true);
    let { form } = $props();

    $effect(() => {
        if (form?.message) showError = true;
    })

    let errorMessage = $derived(showError ? (form?.message ?? "") : "");
</script>

<div class="card" id='auth'>

    {#if signUpFlag == false}
        <h1 class="title">Login</h1>
        <form class="stack" method='POST' action='?/login' use:enhance>
            <label class="label">Email <input class="input" type="email" placeholder="name@example.com" name='email' required></label>
            <!-- TODO: Add password/text toggle -->
            <label class="label">Password<input class="input" type="password" placeholder="" name='password' required></label>
            <button class="button">Login</button>
        </form>
        <button class="button" onclick={()=>{signUpFlag = true; showError = false;}}>Signup</button>
    {:else}
        <h1 class="title" >Sign Up</h1>
        <form class="stack" method='POST' action='?/signup' use:enhance>
            <label class="label">Name <input class="input" type="text" name='name' required></label>
            <label class="label">Email <input class="input" type="email" placeholder="name@example.com"  name='email' required></label>
            <!-- TODO: Add password/text toggle -->
            <label class="label">Password<input class="input" type="password" name='password' required></label>
            <button class="button">Sign up</button>
        </form>
        <button class="button" onclick={()=>{signUpFlag = false; showError = false;}}>Login</button>
    {/if}
    <div>
        {#if errorMessage}
            <p class="error">{errorMessage}</p>
            <!-- else to keep the space consistent -->
        {:else} <p>&nbsp;</p>
        {/if}
    </div>
</div>

<style>
	#auth {
		box-sizing: border-box;
		max-width: 380px;
		margin: 2rem auto 0;
		padding: 2rem;
		border: var(--border);
	}

	#auth input {
		box-sizing: border-box;
	}

	#auth button {
        margin-top: var(--small-gap);
		box-sizing: border-box;
		width: 100%;
	}

	h1 {
		text-align: center;
	}
    
</style>
