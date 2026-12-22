<script lang='ts'>
    import { enhance } from '$app/forms';
    import Eye from "@lucide/svelte/icons/eye";
    import EyeOff from "@lucide/svelte/icons/eye-off";
    import favicon from '#lib/assets/favicon.svg';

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

<section class="auth-page">
    <div class="left-panel">
        <div class="left-content">
            <div class="heading-row">
                <h1>Welcome back<br />to Charms</h1>
                <img class="brand-logo" src={favicon} alt="Charms logo" />
            </div>
            <p class="tagline">Log in to see what your friends are planning and<br class="desktop-break" /> pick up your next charm.</p>
            <div class="charm-row" aria-hidden="true">
                <div class="charm">🎡</div>
                <div class="charm">🎩</div>
                <div class="charm">🍲</div>
                <div class="charm">📚</div>
            </div>
        </div>
    </div>

    <div class="right-panel">
        <div class="auth-card">
            <div class="auth-tabs" role="tablist" aria-label="Authentication mode">
                <button
                    type="button"
                    class:active={!signUpFlag}
                    role="tab"
                    aria-selected={!signUpFlag}
                    onclick={() => { signUpFlag = false; showError = false; resetPassword(); }}
                >Login</button>
                <button
                    type="button"
                    class:active={signUpFlag}
                    role="tab"
                    aria-selected={signUpFlag}
                    onclick={() => { signUpFlag = true; showError = false; resetPassword(); }}
                >Sign up</button>
            </div>

            {#if signUpFlag == false}
                <form class="auth-form" method="POST" action="?/login" use:enhance>
                    <label>
                        Email
                        <input type="email" placeholder="name@example.com" name="email" required />
                    </label>
                    <label>
                        Password
                        <div class="password">
                            <input type={passwordInputType} placeholder="" name="password" required />
                            <button type="button" class="eye-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onclick={togglePasswordVisability}>
                                {#if !showPassword}<Eye />{:else}<EyeOff />{/if}
                            </button>
                        </div>
                    </label>
                    <button type="submit" class="submit-button">Login</button>
                </form>
                <p class="switch-copy">New here? <button type="button" class="switch-button" onclick={() => { signUpFlag = true; showError = false; resetPassword(); }}>Create an account</button></p>
            {:else}
                <form class="auth-form" method="POST" action="?/signup" use:enhance>
                    <label>
                        Name
                        <input type="text" name="name" required />
                    </label>
                    <label>
                        Email
                        <input type="email" placeholder="name@example.com" name="email" required />
                    </label>
                    <label>
                        Password
                        <div class="password">
                            <input type={passwordInputType} name="password" required />
                            <button type="button" class="eye-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onclick={togglePasswordVisability}>
                                {#if !showPassword}<Eye />{:else}<EyeOff />{/if}
                            </button>
                        </div>
                    </label>
                    <button type="submit" class="submit-button">Sign up</button>
                </form>
                <p class="switch-copy">Already have an account? <button type="button" class="switch-button" onclick={() => { signUpFlag = false; showError = false; resetPassword(); }}>Login</button></p>
            {/if}

            {#if errorMessage}<p class="error" role="alert">{errorMessage}</p>{/if}
        </div>
    </div>
</section>

<style>
    .auth-page {
        position: relative;
        left: 50%;
        width: 100vw;
        min-height: 100vh;
        display: grid;
        grid-template-columns: 50% 50%;
        box-sizing: border-box;
        background: var(--charm-blue);
        padding-inline: clamp(2.5rem, 5rem, 6rem);
        transform: translateX(-50%);
    }

    .left-panel {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        overflow: hidden;
    }

    .left-content {
        width: 100%;
        max-width: 32.5rem;
        margin: 0;
        padding: 0;
        padding-bottom: 0.15rem;
    }

    .heading-row {
        display: flex;
        align-items: center;
        gap: clamp(0.75rem, 1.25rem, 1.25rem);
    }

    .brand-logo {
        width: clamp(6.25rem, 7.25rem, 7.25rem);
        height: clamp(6.25rem, 7.25rem, 7.25rem);
        flex: 0 0 auto;
        object-fit: contain;
    }

    .left-content h1 {
        margin: 0 0 var(--med-gap);
        color: var(--charm-black);
        font-size: clamp(2.35rem, 3.75rem, 3.75rem) !important;
        line-height: 0.98;
        letter-spacing: 0.08em;
        text-transform: none;
    }

    .tagline {
        margin: 0 0 var(--big-gap);
        color: var(--charm-black);
        font-size: clamp(0.9rem, 1.12rem, 1.12rem);
    }

    .charm-row {
        display: flex;
        gap: var(--small-gap);
    }

    .charm {
        width: 3.5rem;
        height: 3.5rem;
        display: grid;
        place-items: center;
        border: var(--charm-border);
        border-radius: 50%;
        background: var(--charm-box);
        box-shadow: 0.0625rem 0.125rem 0 rgba(43, 29, 61, 0.18);
        font-size: 1.55rem;
    }

    .charm:nth-child(1) {
        background: var(--charm-yellow);
    }

    .charm:nth-child(2) {
        background: var(--charm-pink);
    }

    .charm:nth-child(3) {
        background: var(--charm-blue);
    }

    .charm:nth-child(4) {
        background: var(--charm-lime);
    }

    .right-panel {
        display: grid;
        place-items: center;
        min-height: 100vh;
        padding: 0;
    }

    .auth-card {
        width: min(27.5rem, calc(100% - 4rem));
        box-sizing: border-box;
        padding: var(--med-gap) var(--big-gap) var(--med-gap);
        background: var(--charm-box);
        border: var(--charm-border);
        border-radius: 0.25rem;
        box-shadow: 0.4375rem 0.4375rem 0 var(--charm-black);
    }

    .auth-tabs {
        height: 2.75rem;
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-bottom: var(--med-gap);
        border: var(--charm-border);
        border-radius: 0.25rem;
        overflow: hidden;
    }

    .auth-tabs button {
        min-width: 0;
        margin: 0;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        background: var(--charm-box) !important;
        color: var(--charm-black);
        font-family: 'Bitcount Grid Double', monospace;
        font-size: 0.95rem;
        letter-spacing: 0.08em;
        transform: none !important;
    }

    .auth-tabs button:first-child {
        border-right: 0.09375rem solid var(--charm-black) !important;
    }

    .auth-tabs button.active {
        background: var(--charm-yellow) !important;
        box-shadow: inset 0 0 0 0.125rem var(--charm-black), 0 0 0 0.125rem var(--charm-black) !important;
    }

    .auth-form {
        display: flex;
        flex-direction: column;
        gap: var(--med-gap);
    }

    .auth-form label {
        display: flex;
        flex-direction: column;
        gap: var(--small-gap);
        color: var(--charm-black);
        font-size: 0.78rem;
        font-weight: 800;
    }

    .auth-form input {
        box-sizing: border-box;
        width: 100%;
        height: 2.375rem;
        padding: 0.45rem 0.65rem;
        border: var(--charm-border);
        border-radius: 0.1875rem;
        background: var(--charm-box);
        color: var(--charm-black);
        font-size: 0.85rem;
        box-shadow: none;
    }

    .password {
        position: relative;
    }

    .password input {
        padding-right: 2.625rem;
    }

    .password .eye-button {
        position: absolute;
        right: 0.3125rem;
        top: 0.3125rem;
        width: 1.75rem;
        height: 1.75rem;
        display: grid;
        place-items: center;
        padding: 0;
        border: 0 !important;
        border-radius: 0.125rem !important;
        background: transparent !important;
        box-shadow: none !important;
        color: var(--charm-black);
    }

    .password .eye-button :global(svg) {
        width: 0.9375rem;
        height: 0.9375rem;
    }

    .submit-button {
        width: 100%;
        height: 2.625rem;
        margin-top: 0.1rem;
        border: var(--charm-border) !important;
        border-radius: 0.1875rem !important;
        background: var(--charm-hot-pink) !important;
        color: white !important;
        box-shadow: 0.125rem 0.125rem 0 var(--charm-black) !important;
    }

    .submit-button:hover {
        background: var(--charm-pink) !important;
        color: var(--charm-black) !important;
        transform: none;
    }

    .switch-copy {
        margin: var(--med-gap) 0 0;
        text-align: center;
        color: var(--charm-black);
        font-size: 0.76rem;
    }

    .switch-copy .switch-button {
        display: inline;
        width: auto;
        margin: 0;
        padding: 0;
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        color: var(--charm-black);
        font-size: inherit;
        font-weight: 800;
        text-decoration: underline;
        text-decoration-thickness: 0.0625rem;
        text-underline-offset: 0.125rem;
    }

    .error {
        margin: var(--small-gap) 0 0;
        color: var(--charm-danger);
        font-size: 0.78rem;
        text-align: center;
    }

    @media (max-width: 56.25rem) {
        .auth-page {
            grid-template-columns: 52% 48%;
            padding-inline: 2rem;
        }

        .left-content {
            padding: 0;
        }

        .left-content h1 {
            font-size: clamp(2.15rem, 3.25rem, 3.25rem) !important;
        }

        .brand-logo {
            width: clamp(5.125rem, 6.5rem, 6.5rem);
            height: clamp(5.125rem, 6.5rem, 6.5rem);
        }

        .auth-card {
            width: calc(100% - 2.25rem);
        }

        .right-panel {
            padding: 0;
        }
    }

    @media (max-width: 42.5rem) {
        .auth-page {
            display: block;
            min-height: 100vh;
            padding: 0;
        }

        .left-panel {
            min-height: 14.6875rem;
            align-items: flex-end;
        }

        .left-content {
            max-width: none;
            padding: 2.75rem 1.5rem 2rem;
        }

        .left-content h1 {
            margin-bottom: 0.7rem;
            font-size: clamp(2.1rem, 3.2rem, 3.2rem) !important;
        }

        .heading-row {
            justify-content: flex-start;
            gap: 0.75rem;
        }

        .brand-logo {
            width: 4.25rem;
            height: 4.25rem;
        }

        .tagline {
            margin-bottom: 1.1rem;
            font-size: 0.82rem;
        }

        .desktop-break {
            display: none;
        }

        .charm-row {
            gap: 0.45rem;
        }

        .charm {
            width: 2.625rem;
            height: 2.625rem;
            font-size: 1.15rem;
        }

        .right-panel {
            min-height: calc(100vh - 14.6875rem);
            padding: 1.5rem 0 2.25rem;
        }

        .auth-card {
            width: calc(100% - 3rem);
            max-width: 27.5rem;
        }
    }
</style>
