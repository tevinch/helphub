<script setup>
import { ref } from 'vue'
import AlertExample from './AlertExample.vue'

const hasAction = ref(true)
const stacked = ref(false)
</script>

<template>
  <main>
    <h1>Responsive alert actions</h1>
    <p>Narrow the window to see how the two alerts place their actions.</p>

    <section data-testid="responsive-alert" aria-labelledby="responsive-heading">
      <h2 id="responsive-heading">Action in the content slot</h2>
      <div class="options">
        <label><input v-model="hasAction" data-testid="optional-action" type="checkbox"> Show the optional action</label>
        <label><input v-model="stacked" data-testid="force-stack" type="checkbox"> Always stack the action</label>
      </div>
      <div data-testid="example-width">
        <AlertExample :has-action="hasAction" :stacked="stacked" />
      </div>
    </section>

    <section data-testid="append-alert" aria-labelledby="append-heading">
      <h2 id="append-heading">Action in the append slot</h2>
      <div data-testid="example-width">
        <AlertExample append has-action />
      </div>
    </section>
  </main>
</template>

<style>
body {
  font-family: system-ui, sans-serif;
}

main {
  max-inline-size: 48rem;
  margin-inline: auto;
  padding: 1rem;
}

section {
  margin-block-start: 1.5rem;
}

h2 {
  margin-block-end: 0.5rem;
  font-size: 1.25rem;
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-block-end: 0.75rem;
}
</style>
