<script lang='ts'>
    import {resolve} from '$app/paths';
    import Charm from './Charm.svelte';
    import defaultActivityImg from '#lib/assets/activities/default_activity_img.jpg';

    let props = $props();
    let activity = $derived(props.activity);
</script>

<div class="card">
  <div class="card-image">
    <figure class="image is-4by3">
      <img src={activity.image || defaultActivityImg} alt={`${activity.title} image`} />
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
      <p>
        {activity.description}
      </p>
        <br />
        {#if activity.date != null}
          <time datetime={activity.date.$date}>
              {new Date(activity.date.$date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}
          </time>
      {/if}
    </div>
  </div>
</div>

<style>

.card {
  min-width: 20rem;
  max-width: 30rem;
  height: 30rem;
}

.card h1 {
  max-width: 15ch;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.content p {
  max-width: 40ch;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}

</style>