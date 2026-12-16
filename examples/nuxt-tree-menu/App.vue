<script setup>
import { computed, ref } from 'vue'

const items = ref([
  { id: 'draft', label: 'Draft', children: [
    { id: 'start', label: 'Start' },
    { id: 'review', label: 'Review' },
    { id: 'locked', label: 'Locked', disabled: true }
  ] },
  { id: 'other', label: 'Review' }
])
const disabled = ref(false)
const selection = ref()
const initial = ref('start')
const expanded = ref(['draft'])
const currentKey = ref()
let opener

// Add a stable marker to the built-in item. Labels need not be unique.
const tree = computed(() => {
  const rows = new Map()
  function decorate(item) {
    const marker = 'state-key-' + item.id
    rows.set(marker, item)
    return { ...item, class: [item.class, marker], children: item.children?.map(decorate) }
  }
  return { nodes: items.value.map(decorate), rows }
})

function target(event) {
  const { rows } = tree.value
  const row = event.target.closest('[role="treeitem"]')
  const key = row && [...row.classList].find(name => rows.has(name))
  const item = rows.get(key)
  if (disabled.value || !item || item.disabled) {
    event.stopPropagation()
    return false
  }
  currentKey.value = key
  opener = row
  return true
}

function keyboard(event) {
  if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return
  if (!target(event)) return
  event.preventDefault()
  const { left, bottom } = opener.getBoundingClientRect()
  opener.dispatchEvent(new MouseEvent('contextmenu', {
    bubbles: true, cancelable: true, clientX: left, clientY: bottom
  }))
}

function returnFocus(event) {
  if (opener?.isConnected && !disabled.value) {
    event.preventDefault()
    opener.focus({ preventScroll: true })
  }
}

const actions = computed(() => {
  const item = tree.value.rows.get(currentKey.value)
  if (!item || disabled.value || item.disabled) return []
  if (item.children?.length) {
    const open = expanded.value.includes(item.id)
    return [{
      label: (open ? 'Collapse ' : 'Expand ') + item.label,
      onSelect() {
        expanded.value = open
          ? expanded.value.filter(id => id !== item.id)
          : [...expanded.value, item.id]
      }
    }]
  }
  return [{
    label: 'Set ' + item.label + ' as initial state',
    onSelect() { initial.value = item.id }
  }]
})
</script>

<template>
  <UApp>
    <main class="max-w-md p-6">
      <h1>States</h1>
      <UContextMenu :items="actions" :disabled="disabled" :content="{ onCloseAutoFocus: returnFocus }">
        <div>
          <UTree
            v-model="selection"
            v-model:expanded="expanded"
            :items="tree.nodes"
            :get-key="item => item.id"
            :disabled="disabled"
            aria-label="States"
            @contextmenu="target"
            @pointerdown="event => { if (event.pointerType !== 'mouse') target(event) }"
            @keydown="keyboard"
          />
        </div>
      </UContextMenu>
      <p>Selection <output id="selection">{{ selection?.id }}</output></p>
      <p>Initial state <output id="initial">{{ initial }}</output></p>
      <label><input type="checkbox" v-model="disabled"> Disable tree</label>
    </main>
  </UApp>
</template>
