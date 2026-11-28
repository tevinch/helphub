<script setup>
import { computed, reactive, ref } from 'vue'

const signers = [
  { value: 'ada', label: 'Ada Lovelace' },
  { value: 'grace', label: 'Grace Hopper' },
  { value: 'katherine', label: 'Katherine Johnson' }
]

const state = reactive({ signers: [] })
const search = ref('')
const submitted = ref(null)
const visibleSigners = computed(() => {
  const query = search.value.trim().toLowerCase()
  return signers.filter(signer => signer.label.toLowerCase().includes(query))
})

function validate(values) {
  return values.signers.length
    ? []
    : [{ name: 'signers', message: 'Pick at least one signer.' }]
}

function submit(event) {
  submitted.value = [...event.data.signers]
}

function clearSelection() {
  state.signers = []
  submitted.value = null
}
</script>

<template>
  <UApp>
    <main class="mx-auto max-w-xl space-y-4 p-6">
      <h1 class="text-xl font-semibold">Choose signers</h1>

      <UForm
        v-slot="{ errors }"
        :state="state"
        :validate="validate"
        class="space-y-4"
        @submit="submit"
      >
        <UPageCard
          data-testid="signer-card"
          :ui="{ root: errors.some(error => error.name === 'signers') ? 'ring-error' : '' }"
        >
          <UInput
            v-model="search"
            type="search"
            aria-label="Search signers"
            placeholder="Search signers"
          />
          <UFormField name="signers">
            <UCheckboxGroup
              v-model="state.signers"
              legend="Select signers"
              :items="visibleSigners"
            />
            <p v-if="!visibleSigners.length" class="text-sm text-muted">No matching signers.</p>
          </UFormField>
        </UPageCard>

        <div class="flex gap-2">
          <UButton type="submit">Submit</UButton>
          <UButton type="button" color="neutral" variant="outline" @click="clearSelection">
            Clear selection
          </UButton>
        </div>
      </UForm>

      <p v-if="submitted" role="status">Submitted signer IDs: {{ submitted.join(', ') }}</p>
    </main>
  </UApp>
</template>
