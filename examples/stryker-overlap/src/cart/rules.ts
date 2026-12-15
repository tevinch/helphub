export const unchanged = [
  'low',
  'medium',
]
export const rules = [
  'below',
  'edited',
  'above',
]
export const details = {
  name: 'Item',
  label: 'Cart',
}
export const visible = rules.filter(
  value => value === 'edited'
)
