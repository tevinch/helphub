<script setup>
import { ref } from 'vue'
import { useDate, useLocale } from 'vuetify'

const adapter = useDate()
const { current } = useLocale()
const chosen = ref(new Date(2026, 11, 24))
const start = ref(undefined)
const width = ref('narrow')
const weekdaysOnly = ref(false)
</script>

<template>
  <main>
    <h1>Calendar labels</h1>
    <div class="options">
      <label>Language
        <select v-model="current">
          <option value="eu">Basque</option>
          <option value="en">English</option>
        </select>
      </label>
      <label>Week starts
        <select v-model="start">
          <option :value="undefined">Locale default</option>
          <option :value="0">Sunday</option>
          <option :value="1">Monday</option>
        </select>
      </label>
      <label>Labels
        <select v-model="width">
          <option value="narrow">Narrow</option>
          <option value="short">Short</option>
        </select>
      </label>
      <label><input type="checkbox" v-model="weekdaysOnly"> Weekdays only</label>
    </div>
    <VDatePicker
      v-model="chosen"
      :first-day-of-week="start"
      :weekday-format="width"
      :weekdays="weekdaysOnly ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6]"
    />
    <p>Selected date <output>{{ chosen ? adapter.toISO(chosen) : 'None' }}</output></p>
  </main>
</template>

<style>
main { max-width: 25rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui, sans-serif }
h1 { font-size: 1.5rem }
.options { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin: 1rem 0 }
select { display: block; padding: .2rem .5rem; border: 1px solid #607d8b; border-radius: .25rem; appearance: auto }
input, select { cursor: pointer }
p { padding: 1rem 0 }
output { font-weight: bold }
</style>
