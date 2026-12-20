<script lang='ts'>
    import {resolve} from '$app/paths';
    import Charm from './Charm.svelte';

    let props = $props();
    let activity = $derived(props.activity);
</script>

<div class="card">
  <div class="card-image">
    <figure class="image is-4by3">
      {#if activity.image}
        <img src={activity.image} alt={`${activity.title} image`}/>
      {:else}
        <img
          src="https://bulma.io/assets/images/placeholders/1280x960.png"
          alt="Placeholder image"
        />
    {/if}
    </figure>
  </div>
  <div class="card-content">
    <div class="media">
      <div class="media-left">
        <figure class="image is-48x48">
          <img
            src="https://bulma.io/assets/images/placeholders/96x96.png"
            alt="Placeholder image"
          />
        </figure>
      </div>
      <div class="media-content">
        <a class="title is-4" href={resolve('/activities/[id]', {id: activity._id.$oid})}>
            <h1>{activity.title}</h1>
        </a>
        <p class="subtitle is-6">{props.username}</p>
      </div>
    </div>

    <div class="content">
        {activity.description}
        <br />
        {#if activity.date != null}
          <time datetime={activity.date.$date}>
              {new Date(activity.date.$date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'America/Chicago' })}
          </time>
      {/if}
    </div>
  </div>
</div>