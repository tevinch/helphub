<script setup>
import { computed } from 'vue'
import { Time } from '@internationalized/date'

const value = defineModel()
const props = defineProps({
  label: { type: String, required: true },
  range: Boolean,
  minValue: Object,
  maxValue: Object,
  hourCycle: { type: Number, default: 24 },
  locale: { type: String, default: 'en-US' },
  disabled: Boolean,
  readonly: Boolean
})

const formatter = computed(() => new Intl.DateTimeFormat(props.locale, {
  hour: '2-digit', minute: '2-digit',
  hourCycle: props.hourCycle === 12 ? 'h12' : 'h23',
  timeZone: 'UTC'
}))

const slots = computed(() => Array.from({ length: 96 }, (_, index) => {
  const hour = Math.floor(index / 4)
  const minute = (index % 4) * 15
  return {
    time: new Time(hour, minute),
    label: formatter.value.format(Date.UTC(2000, 0, 1, hour, minute))
  }
}).filter(({ time }) =>
  (!props.minValue || time.compare(props.minValue) >= 0) &&
  (!props.maxValue || time.compare(props.maxValue) <= 0)
))

function allowed(part, time) {
  if (part === 'start' && value.value?.end) return time.compare(value.value.end) <= 0
  if (part === 'end' && value.value?.start) return time.compare(value.value.start) >= 0
  return true
}

function pick(part, time, close) {
  if (props.disabled || props.readonly || !allowed(part, time)) return
  value.value = props.range ? { ...value.value, [part]: time } : time
  close()
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <UInputTime v-model="value" :aria-label="label" :locale="locale"
      :range="range" :hour-cycle="hourCycle" :min-value="minValue" :max-value="maxValue"
      :readonly="readonly" :disabled="disabled" granularity="minute">
      <template #separator><span aria-hidden="true">–</span></template>
    </UInputTime>
    <UPopover v-for="part in range ? ['start', 'end'] : ['time']" :key="part"
      :content="{ 'aria-label': label + ' ' + part }">
      <UButton type="button" variant="soft" :disabled="disabled || readonly">
        Pick {{ part }}
      </UButton>
      <template #content="{ close }">
        <div class="grid max-h-60 grid-cols-2 gap-1 overflow-auto p-2">
          <button v-for="slot in slots" :key="slot.time.toString()" type="button"
            class="rounded px-3 py-2 tabular-nums hover:bg-accented focus-visible:outline-2 disabled:opacity-40"
            :disabled="disabled || readonly || !allowed(part, slot.time)"
            :aria-pressed="(range ? value?.[part] : value)?.compare(slot.time) === 0"
            @click="pick(part, slot.time, close)">
            {{ slot.label }}
          </button>
          <span v-if="!slots.length">No quarter hours in this window</span>
        </div>
      </template>
    </UPopover>
  </div>
</template>
