import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import { VDatePicker } from 'vuetify/components'
import { en } from 'vuetify/locale'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import 'vuetify/styles'
import { date } from './picker.js'
import App from './App.vue'

// Supply the app's own message catalog here. This demo changes only the title.
const eu = { ...en, datePicker: { ...en.datePicker, title: 'Hautatu data' } }
const vuetify = createVuetify({
  components: { VDatePicker },
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { locale: 'eu', messages: { eu, en } },
  date,
})
createApp(App).use(vuetify).mount('#app')
