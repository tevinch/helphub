<script setup>
import { ref, useId } from 'vue'

defineProps({
  append: Boolean,
  hasAction: Boolean,
  stacked: Boolean,
})

const detailsId = useId()
const showDetails = ref(false)
const message = 'This item is waiting for a review before it can move to the next stage. The review checks that the description matches what was submitted.'
</script>

<template>
  <VAlert type="info" color="primary" variant="tonal" title="Review pending" role="group" aria-label="Review status">
    <template #text>
      <div :class="{ 'alert-content': !append, 'alert-content--stacked': stacked }">
        <p class="alert-message" data-testid="alert-message" role="status">{{ message }}</p>
        <VBtn
          v-if="hasAction && !append"
          class="alert-action"
          variant="outlined"
          :aria-controls="detailsId"
          :aria-expanded="showDetails"
          @click="showDetails = !showDetails"
        >
          <span class="alert-action-label">{{ showDetails ? 'Hide review details' : 'Show review details' }}</span>
        </VBtn>
      </div>
    </template>

    <template v-if="hasAction && append" #append>
      <VBtn
        variant="outlined"
        :aria-controls="detailsId"
        :aria-expanded="showDetails"
        @click="showDetails = !showDetails"
      >{{ showDetails ? 'Hide review details' : 'Show review details' }}</VBtn>
    </template>
  </VAlert>

  <div v-show="hasAction && showDetails" :id="detailsId" class="details" role="region" aria-label="Review details">
    The checklist is ready. Confirm the item description before completing the review.
  </div>
</template>

<style scoped>
.alert-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
}

.alert-message {
  flex: 1 1 min(100%, 18rem);
  min-inline-size: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.alert-content--stacked > .alert-message {
  flex-basis: 100%;
}

.alert-action {
  flex: 0 0 auto;
  max-inline-size: 100%;
  min-inline-size: 0;
  block-size: auto;
  min-block-size: 2.25rem;
  padding-block: 0.25rem;
}

.alert-action-label {
  white-space: normal;
  overflow-wrap: anywhere;
}

.details {
  margin-block-start: 0.75rem;
  padding-inline: 1rem;
}
</style>
