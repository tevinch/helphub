import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import { VAlert, VBtn } from 'vuetify/components'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import 'vuetify/styles'
import App from './App.vue'

const vuetify = createVuetify({
  components: { VAlert, VBtn },
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
})

createApp(App).use(vuetify).mount('#app')
