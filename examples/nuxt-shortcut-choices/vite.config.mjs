import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'

export default { plugins: [vue(), ui({ router: false, dts: false })] }
