<script lang='ts'>
    import {resolve} from '$app/paths';
    import Charm from './Charm.svelte';
    import defaultActivityImg from '#lib/assets/activities/default_activity_img.jpg';

    let props = $props();
    let activity = $derived(props.activity);
    let ownerName = $derived(
      props.username ??
      activity.participants?.find(
        (participant: { id: { $oid: string }; name: string }) =>
          participant.id.$oid === activity.creator.$oid
      )?.name ??
      'Unknown'
    );
</script>

<div class="card">
  <div class="card-image">
    <figure class="image activity-image">
      <img src={activity.image || defaultActivityImg} alt={`${activity.title} image`} />
    </figure>
  </div>
  <div class="card-content">
    <a class="activity-title" href={resolve('/activities/[id]', {id: activity._id.$oid})}>
      <h1>{activity.title}</h1>
    </a>
    <div class="content activity-content">
      <p>
        {activity.description}
      </p>
      <div class="activity-footer">
        <div class="activity-owner">
          <span class="activity-avatar" aria-hidden="true"></span> <!-- need to change this to user pfp later -->
          <span class="activity-owner-name">{ownerName}</span>
        </div>
        {#if activity.date != null}
          {@const date = new Date(activity.date.$date)}
          <time class="tag activity-date" datetime={activity.date.$date}>
            {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) + '·' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })}
          </time>
        {:else}
          <span class="tag activity-date">Date TBD</span>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
.card {
  display: flex;
  flex-direction: column;
  min-width: 20rem;
  max-width: 30rem;
  height: 24rem;
}

.card-content {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.activity-image {
  aspect-ratio: 2 / 1;
}

.activity-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.activity-title h1 {
  max-width: 100%;
  color: black;
  font-size: 1.25rem !important;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin: 0;
}

.activity-content p {
  max-width: 40ch;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.activity-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--med-gap);
  margin-top: auto;
  padding-top: 0.9rem;
  border-top: 2px dashed #d4ced7;
}

.activity-owner {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 0.75rem;
  font-weight: 700;
}

.activity-avatar {
  display: inline-flex;
  flex: 0 0 2.5rem;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: var(--charm-border);
  border-radius: 50%;
  background-color: var(--charm-pink);
}

.activity-owner-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-date {
  flex-shrink: 0;
  border: var(--charm-border);
  border-radius: 5rem;
  background-color: var(--charm-yellow) !important;
  white-space: nowrap;
}
</style>