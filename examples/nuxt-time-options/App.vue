<script setup>
import { computed, ref, shallowRef } from 'vue'
import { Time } from '@internationalized/date'
import TimeOptions from './TimeOptions.vue'

const first = new Time(8, 10)
const last = new Time(18)
const pickup = shallowRef(new Time(9, 7))
const hours = shallowRef({ start: new Time(10), end: new Time(17) })
const locked = ref(false)
const receipt = ref('')

function withinHours(t) {
  return t && t.compare(first) >= 0 && t.compare(last) <= 0
}

const valid = computed(() => withinHours(pickup.value) &&
  withinHours(hours.value?.start) && withinHours(hours.value?.end) &&
  hours.value.start.compare(hours.value.end) <= 0)

function clear() {
  pickup.value = undefined
  hours.value = { start: undefined, end: undefined }
  receipt.value = ''
}

function save() {
  if (locked.value || !valid.value) return
  receipt.value = [pickup.value, hours.value.start, hours.value.end]
    .map(t => t.toString().slice(0, 5)).join(' / ')
}
</script>

<template>
  <UApp>
    <form class="space-y-4" @submit.prevent="save">
      <h1 class="text-xl font-semibold">Collection desk</h1>
      <p>Type a time from 08:10 to 18:00 or pick a quarter hour.</p>
      <h2>Pickup</h2>
      <TimeOptions v-model="pickup" label="Pickup" :hour-cycle="12"
        :min-value="first" :max-value="last" :readonly="locked" />
      <h2>Desk hours</h2>
      <TimeOptions v-model="hours" label="Desk hours" range
        :min-value="first" :max-value="last" :disabled="locked" />
      <label><input v-model="locked" type="checkbox"> Lock fields</label>
      <p v-if="!valid">Choose complete times within the window, in order.</p>
      <div class="flex gap-4">
        <UButton type="submit" :disabled="locked || !valid">Save</UButton>
        <UButton type="button" variant="outline" :disabled="locked" @click="clear">Clear</UButton>
        <output>{{ receipt }}</output>
      </div>
    </form>
  </UApp>
</template>
