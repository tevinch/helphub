import { VuetifyDateAdapter } from 'vuetify/date/adapters/vuetify'
import { format } from 'date-fns/format'
import { eu } from 'date-fns/locale/eu'

const labels = ['ig', 'al', 'ar', 'az', 'og', 'or', 'lr']
const widths = { narrow: 'weekdayNarrow', short: 'weekdayShort', long: 'weekday' }

export class PickerDates extends VuetifyDateAdapter {
  getWeekdays(firstDayOfWeek, width = 'narrow') {
    const key = widths[width]
    const label = this.formats?.[key]
    if (this.locale !== 'eu-ES' || typeof label !== 'function') {
      return super.getWeekdays(firstDayOfWeek, width)
    }
    const start = this.startOfWeek(new Date(2000, 0, 5), firstDayOfWeek)
    return Array.from({ length: 7 }, (_, i) =>
      label(this.addDays(start, i), key, this.locale)
    )
  }
}

// Only the picker text below needs date-fns. The weekday strip can use
// a plain array. English and other locales retain the built-in formats.
const localized = render => (date, key, locale) =>
  locale === 'eu-ES'
    ? render(date)
    : new VuetifyDateAdapter({ locale }).format(date, key)

const text = pattern => date => format(date, pattern, { locale: eu })
export const date = {
  adapter: PickerDates,
  locale: { eu: 'eu-ES' },
  formats: {
    weekdayNarrow: d => labels[d.getDay()],
    weekdayShort: localized(d => labels[d.getDay()] + '.'),
    weekday: localized(text('EEEE')),
    month: localized(text('LLLL')),
    monthShort: localized(text('LLL')),
    monthAndYear: localized(text('yyyy LLLL')),
    normalDateWithWeekday: localized(d => labels[d.getDay()] + '. ' + text('MMM d')(d)),
    fullDateWithWeekday: localized(text('EEEE, yyyy MMMM d')),
  },
}
