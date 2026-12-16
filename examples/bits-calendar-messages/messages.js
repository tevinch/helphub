// Exact locale tags. Each missing entry falls back to the original message.
export const calendarCopy = {
  'en-US': { selected: day => `Day chosen: ${day}` },
  'en-GB': {
    selected: day => `Chosen date: ${day}`,
    selectedRange: (start, end) => `From ${start} until ${end}`,
    cleared: () => 'Selection cleared.'
  }
}
