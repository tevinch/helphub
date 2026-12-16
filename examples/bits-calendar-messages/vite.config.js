import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { calendarMessages } from './calendar-messages.js'

export default defineConfig({
  plugins: [calendarMessages(), svelte()],
  optimizeDeps: { exclude: ['bits-ui'] }
})
