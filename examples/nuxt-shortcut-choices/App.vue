<script setup>
import { ref } from 'vue'

const text = ref('<p>Keep draft text.</p>')
const control = ref()
const lastUsed = ref('')
const alternatives = [['Ctrl', 'Shift', 'S'], ['Ctrl', 'Shift', 'X']]
const spoken = alternatives.map(keys => keys.join(' + ')).join(' or ')
const shortcuts = alternatives.map(keys => keys.join('+').replace('Ctrl', 'Control')).join(' ')

function strike(editor) {
  if (!editor?.isEditable) return false
  return editor.chain().focus().toggleStrike().run()
}

const editorProps = {
  handleKeyDown(view, event) {
    if (!view.editable || view.composing || event.isComposing ||
        !event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey) return false
    const chord = alternatives.find(keys => keys.at(-1) === event.key.toUpperCase())
    if (!chord) return false
    if (event.repeat) return true
    if (!strike(control.value.editor)) return false
    lastUsed.value = chord.join(' + ')
    return true
  },
}
</script>

<template>
  <UApp>
    <section class="mx-auto max-w-xl p-8 space-y-4">
      <p>Select a word, then try either keyboard shortcut shown on the button.</p>
      <UEditor ref="control" v-model="text" content-type="html"
        :editor-props="editorProps" class="border p-3 rounded">
        <template #default="{ editor }">
          <UTooltip :content="{ ariaLabel: 'Strikethrough, ' + spoken }">
            <UButton :aria-keyshortcuts="shortcuts" label="Strikethrough"
              @mousedown.prevent @click="strike(editor)" />
            <template #content>
              <span>Strikethrough</span>
              <template v-for="(keys, index) in alternatives" :key="keys.join('+')">
                <span v-if="index">or</span>
                <span class="inline-flex gap-1">
                  <UKbd v-for="key in keys" :key="key" size="sm">{{ key }}</UKbd>
                </span>
              </template>
            </template>
          </UTooltip>
        </template>
      </UEditor>
      <p>Last shortcut used: <output>{{ lastUsed }}</output></p>
      <pre>{{ text }}</pre>
      <p>Read-only copy</p>
      <UEditor :model-value="text" content-type="html" :editable="false"
        :editor-props="editorProps" class="border p-3 rounded" />
      <input aria-label="Other input" class="border p-2" />
    </section>
  </UApp>
</template>
