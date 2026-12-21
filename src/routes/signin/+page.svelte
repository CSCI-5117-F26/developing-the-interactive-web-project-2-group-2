<script lang='ts'>
    import { enhance } from '$app/forms';
    import Eye from "@lucide/svelte/icons/eye";
    import EyeOff from "@lucide/svelte/icons/eye-off";

    let signUpFlag = $state(false);
    let showError = $state(true);
    let { form } = $props();
    let showPassword = $state(false);
    let passwordInputType = $state("password");

    $effect(() => {
        if (form?.message) showError = true;
    })

    let errorMessage = $derived(showError ? (form?.message ?? "") : "");

    function togglePasswordVisability(e: any) {
        e.preventDefault();

        showPassword = !showPassword;
        if (showPassword) {
            passwordInputType = "text";
        } else {
            passwordInputType = "password";
        }
    }

    function resetPassword() {
        showPassword = false;
        passwordInputType = "password";
    }
</script>

<div class="card" id='auth'>

    {#if signUpFlag == false}
        <h1 class="title">Login</h1>
        <form class="stack" method='POST' action='?/login' use:enhance>
            <label class="label">Email <input class="input" type="email" placeholder="name@example.com" name='email' required></label>
            <label class="label">
                Password
                <div class='password'>
                    <input class="input" type={passwordInputType} placeholder="" name='password' required>
                    <button class='eyeButton' onclick={(e)=>{togglePasswordVisability(e)}}>
                    {#if !showPassword}
                        <Eye />
                    {:else}
                        <EyeOff />
                    {/if}
                    </button>
                </div>
            </label>
            
            <button class="button">Login</button>
        </form>
        <button class="button" onclick={()=>{signUpFlag = true; showError = false; resetPassword();}}>Signup</button>
    {:else}
        <h1 class="title" >Sign Up</h1>
        <form class="stack" method='POST' action='?/signup' use:enhance>
            <label class="label">Name <input class="input" type="text" name='name' required></label>
            <label class="label">Email <input class="input" type="email" placeholder="name@example.com"  name='email' required></label>
            <label class="label">
                Password
                <div class='password'>
                    <input class="input" type={passwordInputType} name='password' required>
                    <button class='eyeButton' onclick={togglePasswordVisability}>
                    {#if !showPassword}
                        <Eye />
                    {:else}
                        <EyeOff />
                    {/if}
                    </button>
                </div>
            </label>
            <button class="button">Sign up</button>
        </form>
        <button class="button" onclick={()=>{signUpFlag = false; showError = false; resetPassword();}}>Login</button>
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

    .password {
        display: flex;
    }

    .eyeButton {
        flex-shrink: 4;
    }
    
</style>
